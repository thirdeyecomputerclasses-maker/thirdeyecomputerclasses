const crypto = require("crypto");
const Submission = require("../models/Submission");
const { getDBStatus } = require("../config/db");

const DEFAULT_TECC_LEAD_URL = "https://tecc.simplifywithai.in/api/public/website-lead";
const ELIGIBLE_FORM_TYPES = new Set(["course_inquiry", "contact"]);
const SUCCESS_STATUSES = new Set([
  "created",
  "duplicate",
  "reopened",
  "duplicate_external_id",
  "discarded",
]);
// Retry delays in milliseconds per guide: 1 min, 5 min, 30 min (then every 30 min)
const RETRY_DELAYS_MS = [60 * 1000, 5 * 60 * 1000, 30 * 60 * 1000];
const SWEEP_INTERVAL_MS = 2 * 60 * 1000;

const inFlightIds = new Set();
let retryTimer = null;

function isEnquiryEligibleForTecc(submission) {
  return Boolean(submission && ELIGIBLE_FORM_TYPES.has(submission.formType));
}

function getTeccConfig() {
  const url = (process.env.TECC_LEAD_URL || DEFAULT_TECC_LEAD_URL).trim();
  const key = (process.env.TECC_LEAD_KEY || "").trim();
  return { url, key, isConfigured: Boolean(url && key) };
}

function formatLearningMode(mode) {
  switch ((mode || "").toLowerCase()) {
    case "online":
      return "Live Online (Remote)";
    case "classroom":
      return "Classroom (Offline)";
    case "hybrid":
      return "Hybrid";
    case "any":
      return "Any";
    default:
      return mode || "";
  }
}

function normalizeMobile(phone) {
  const raw = String(phone || "").trim();
  const digits = raw.replace(/[^0-9]/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 11 && digits.startsWith("0")) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return raw;
}

function hasValidIndianMobileDigits(phone) {
  const digits = String(phone || "").replace(/[^0-9]/g, "");
  if (digits.length === 10) return /^[6-9]/.test(digits) || digits.length === 10;
  if (digits.length === 11 && digits.startsWith("0")) return true;
  if (digits.length === 12 && digits.startsWith("91")) return true;
  return false;
}

function extractAttributionFromUrl(pageUrl) {
  if (!pageUrl || typeof pageUrl !== "string") return {};
  try {
    const parsed = new URL(pageUrl, "https://thirdeyeclasses.com");
    return {
      utm_source: parsed.searchParams.get("utm_source") || "",
      utm_medium: parsed.searchParams.get("utm_medium") || "",
      utm_campaign: parsed.searchParams.get("utm_campaign") || "",
      gclid: parsed.searchParams.get("gclid") || "",
    };
  } catch {
    return {};
  }
}

function buildTeccPayload(submission) {
  const urlAttr = extractAttributionFromUrl(submission.sourceUrl);
  const meta = submission.metadata || {};

  const utmSource = (submission.utm_source || meta.utm_source || urlAttr.utm_source || "").trim();
  const utmMedium = (submission.utm_medium || meta.utm_medium || urlAttr.utm_medium || "").trim();
  const utmCampaign = (submission.utm_campaign || meta.utm_campaign || urlAttr.utm_campaign || "").trim();
  const gclid = (submission.gclid || meta.gclid || urlAttr.gclid || "").trim();

  const branchValue = (submission.preferredBranch || "").trim();
  const courseValue =
    (submission.course || "").trim() ||
    (submission.formType === "contact" ? "General Contact Enquiry" : "");

  const payload = {
    id: String(submission._id),
    name: (submission.name || "").trim(),
    mobile: normalizeMobile(submission.phone),
  };

  if (courseValue) payload.course = courseValue;
  if (branchValue) payload.branch = branchValue;

  if (submission.formType === "course_inquiry" && submission.learningMode) {
    payload.learning_mode = formatLearningMode(submission.learningMode);
  }
  if (submission.message) payload.message = submission.message.trim();
  if (submission.sourceUrl || submission.sourcePage) {
    payload.page_url = (submission.sourceUrl || submission.sourcePage).trim();
  }
  if (submission.email) payload.email = submission.email.trim();
  if (utmSource) payload.utm_source = utmSource;
  if (utmMedium) payload.utm_medium = utmMedium;
  if (utmCampaign) payload.utm_campaign = utmCampaign;
  if (gclid) payload.gclid = gclid;

  return payload;
}

function computeNextRetryAt(attemptsCount) {
  const idx = Math.min(Math.max(0, attemptsCount - 1), RETRY_DELAYS_MS.length - 1);
  return new Date(Date.now() + RETRY_DELAYS_MS[idx]);
}

async function persistSyncResult(id, fields) {
  if (!getDBStatus()) return null;
  return Submission.findByIdAndUpdate(id, { $set: fields }, { returnDocument: "after" });
}

/**
 * Sends a single MongoDB submission to TECC Pulse CRM with HMAC-SHA256 signing.
 * Schedules exponential backoff retries on 5xx / network errors, or marks synced on 200.
 */
async function sendLeadToTecc(submissionOrId) {
  const doc =
    typeof submissionOrId === "string" || !submissionOrId?.formType
      ? await Submission.findById(submissionOrId)
      : submissionOrId;

  if (!doc) {
    return { skipped: true, reason: "Submission not found" };
  }

  const subId = String(doc._id);
  if (!isEnquiryEligibleForTecc(doc)) {
    if (doc.teccSyncStatus !== "skipped") {
      await persistSyncResult(subId, { teccSyncStatus: "skipped", teccNextRetryAt: null });
    }
    return { skipped: true, reason: "Not a student course/contact enquiry" };
  }

  if (doc.teccSynced) {
    return { ok: true, status: doc.teccSyncStatus || "already_synced", alreadySynced: true };
  }

  if (inFlightIds.has(subId)) {
    return { skipped: true, reason: "Sync already in progress" };
  }

  const { url, key, isConfigured } = getTeccConfig();
  if (!isConfigured) {
    await persistSyncResult(subId, {
      teccSyncStatus: "pending",
      teccLastError: "TECC_LEAD_KEY is not configured in backend environment variables.",
      teccNextRetryAt: new Date(Date.now() + 30 * 60 * 1000),
    });
    return { ok: false, status: "not_configured" };
  }

  if (!hasValidIndianMobileDigits(doc.phone)) {
    await persistSyncResult(subId, {
      teccSynced: false,
      teccSyncStatus: "invalid_data",
      teccLastAttemptAt: new Date(),
      teccNextRetryAt: null,
      teccLastError: `Mobile number "${doc.phone}" is not a valid 10-digit Indian mobile.`,
    });
    return { ok: false, status: "invalid_data" };
  }

  inFlightIds.add(subId);
  const nextAttemptCount = (doc.teccSyncAttempts || 0) + 1;

  try {
    const payload = buildTeccPayload(doc);
    const rawBody = JSON.stringify(payload);
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = crypto
      .createHmac("sha256", key)
      .update(`${timestamp}.${rawBody}`)
      .digest("hex");

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Timestamp": timestamp,
        "X-Signature": signature,
      },
      body: rawBody,
      signal: AbortSignal.timeout(15000),
    });

    const data = await res.json().catch(() => ({}));
    const now = new Date();

    if (res.status === 200 && (data.ok === true || SUCCESS_STATUSES.has(data.status))) {
      const resolvedStatus = SUCCESS_STATUSES.has(data.status) ? data.status : "created";
      await persistSyncResult(subId, {
        teccSynced: true,
        teccSyncStatus: resolvedStatus,
        teccSyncAttempts: nextAttemptCount,
        teccLastAttemptAt: now,
        teccSyncedAt: now,
        teccNextRetryAt: null,
        teccLastError: "",
      });
      return { ok: true, status: resolvedStatus, data };
    }

    if (res.status === 400 || res.status === 422) {
      await persistSyncResult(subId, {
        teccSynced: false,
        teccSyncStatus: "invalid_data",
        teccSyncAttempts: nextAttemptCount,
        teccLastAttemptAt: now,
        teccNextRetryAt: null,
        teccLastError: `HTTP ${res.status}: ${data.message || data.error || JSON.stringify(data)}`,
      });
      return { ok: false, status: "invalid_data", httpStatus: res.status, data };
    }

    if (res.status === 401 || res.status === 403) {
      console.error(`[TECC Pulse] Auth/signature failure (${res.status}) for submission ${subId}:`, data);
      await persistSyncResult(subId, {
        teccSynced: false,
        teccSyncStatus: "auth_error",
        teccSyncAttempts: nextAttemptCount,
        teccLastAttemptAt: now,
        teccNextRetryAt: computeNextRetryAt(nextAttemptCount),
        teccLastError: `HTTP ${res.status}: ${data.message || data.error || "Invalid key, signature, or timestamp"}`,
      });
      return { ok: false, status: "auth_error", httpStatus: res.status, data };
    }

    // 5xx or unexpected response -> schedule retry
    const retryAt = computeNextRetryAt(nextAttemptCount);
    await persistSyncResult(subId, {
      teccSynced: false,
      teccSyncStatus: "failed",
      teccSyncAttempts: nextAttemptCount,
      teccLastAttemptAt: now,
      teccNextRetryAt: retryAt,
      teccLastError: `HTTP ${res.status}: ${data.message || data.error || "Upstream error"}`,
    });
    return { ok: false, status: "failed", httpStatus: res.status, retryAt, data };
  } catch (err) {
    const retryAt = computeNextRetryAt(nextAttemptCount);
    console.warn(`[TECC Pulse] Network error for submission ${subId}: ${err.message}`);
    await persistSyncResult(subId, {
      teccSynced: false,
      teccSyncStatus: "failed",
      teccSyncAttempts: nextAttemptCount,
      teccLastAttemptAt: new Date(),
      teccNextRetryAt: retryAt,
      teccLastError: err.message || "Network error",
    });
    return { ok: false, status: "failed", error: err.message, retryAt };
  } finally {
    inFlightIds.delete(subId);
  }
}

/**
 * Finds due unsynced enquiries in MongoDB and retries sending them to TECC Pulse.
 */
async function processPendingTeccLeads({ forceAll = false } = {}) {
  if (!getDBStatus()) return { processed: 0, synced: 0 };
  const { isConfigured } = getTeccConfig();
  if (!isConfigured) return { processed: 0, synced: 0, reason: "TECC_LEAD_KEY not configured" };

  const filter = {
    formType: { $in: Array.from(ELIGIBLE_FORM_TYPES) },
    teccSynced: { $ne: true },
    teccSyncStatus: { $nin: ["invalid_data", "skipped"] },
  };

  if (!forceAll) {
    filter.$or = [
      { teccNextRetryAt: null },
      { teccNextRetryAt: { $lte: new Date() } },
    ];
  }

  const pending = await Submission.find(filter).sort({ createdAt: 1 }).limit(25);
  let synced = 0;
  for (const sub of pending) {
    const result = await sendLeadToTecc(sub);
    if (result?.ok) synced += 1;
  }
  return { processed: pending.length, synced };
}

function startTeccRetryWorker() {
  if (retryTimer) return;
  retryTimer = setInterval(() => {
    processPendingTeccLeads().catch((err) => {
      console.warn("[TECC Pulse] Periodic retry sweep error:", err.message);
    });
  }, SWEEP_INTERVAL_MS);
  if (typeof retryTimer.unref === "function") {
    retryTimer.unref();
  }
}

module.exports = {
  sendLeadToTecc,
  processPendingTeccLeads,
  startTeccRetryWorker,
  isEnquiryEligibleForTecc,
  getTeccConfig,
  extractAttributionFromUrl,
};
