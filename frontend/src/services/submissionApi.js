/**
 * Submission API Service
 * Dispatches website form submissions to MongoDB and retrieves them for Admin panel.
 */

const getCleanBaseUrl = () => {
  const envUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
  if (envUrl) {
    return envUrl.endsWith("/api") ? envUrl.slice(0, -4) : envUrl;
  }
  if (typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
    return "http://localhost:5000";
  }
  return "";
};

const BASE_URL = getCleanBaseUrl();
const API_BASE = `${BASE_URL}/api/submissions`;

if (typeof window !== "undefined" && !BASE_URL && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
  console.warn(
    "[submissionApi] VITE_API_URL is not set! API calls are defaulting to " +
      window.location.origin +
      ". Please configure VITE_API_URL in Netlify site environment variables and redeploy."
  );
}

const ATTRIBUTION_STORAGE_KEY = "thirdeye_lead_attribution";
const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign", "gclid"];

export function captureAttributionParams() {
  if (typeof window === "undefined") return {};
  try {
    const existingRaw = sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    const stored = existingRaw ? JSON.parse(existingRaw) : {};
    const params = new URLSearchParams(window.location.search || "");
    let updated = false;

    ATTRIBUTION_KEYS.forEach((key) => {
      const val = params.get(key);
      if (val) {
        stored[key] = val.trim();
        updated = true;
      }
    });

    if (updated) {
      sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(stored));
    }
    return stored;
  } catch {
    return {};
  }
}

captureAttributionParams();

/**
 * Submit any website form to MongoDB (supports optional resume file upload to ImageKit)
 * @param {Object|FormData} submissionData
 * @param {File|null} resumeFile
 */
export async function createSubmission(submissionData, resumeFile = null) {
  const url = `${API_BASE}`;
  const attribution = captureAttributionParams();
  let body;
  let headers = {};

  if (resumeFile || submissionData instanceof FormData) {
    if (submissionData instanceof FormData) {
      body = submissionData;
    } else {
      const enriched = {
        ...attribution,
        sourceUrl:
          submissionData.sourceUrl ||
          (typeof window !== "undefined" ? window.location.href : ""),
        sourcePage:
          submissionData.sourcePage ||
          (typeof document !== "undefined" ? document.title : ""),
        ...submissionData,
      };
      const fd = new FormData();
      Object.entries(enriched).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          fd.append(k, typeof v === "object" && !(v instanceof File) ? JSON.stringify(v) : v);
        }
      });
      if (resumeFile) {
        fd.append("resume", resumeFile);
      }
      body = fd;
    }
  } else {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify({
      ...attribution,
      sourceUrl:
        submissionData.sourceUrl ||
        (typeof window !== "undefined" ? window.location.href : ""),
      sourcePage:
        submissionData.sourcePage ||
        (typeof document !== "undefined" ? document.title : ""),
      ...submissionData,
    });
  }

  const res = await fetch(url, {
    method: "POST",
    headers,
    body,
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || "Failed to submit form inquiry.");
  }
  return json.data;
}

import { getAuthHeaders } from "./authApi";

/**
 * Fetch all form submissions with optional filtering
 * @param {Object} params { formType, status, search }
 */
export async function getSubmissions(params = {}) {
  const url = new URL(API_BASE, window.location.origin);

  if (params.formType && params.formType !== "all") {
    url.searchParams.set("formType", params.formType);
  }
  if (params.status && params.status !== "all") {
    url.searchParams.set("status", params.status);
  }
  if (params.search) {
    url.searchParams.set("search", params.search);
  }

  const res = await fetch(url.toString(), {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch submissions (${res.status})`);
  }

  const json = await res.json();
  return json.data || [];
}

/**
 * Fetch aggregated submission stats for admin metrics
 */
export async function getSubmissionStats() {
  const res = await fetch(`${API_BASE}/stats`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch stats (${res.status})`);
  }
  const json = await res.json();
  return json.data || { total: 0, contact: 0, franchise: 0, job_application: 0, newSubmissions: 0 };
}

/**
 * Update the status and/or admin notes for a submission
 * @param {string} id
 * @param {string} status 'new' | 'contacted' | 'resolved' | 'in_review'
 * @param {string} adminNotes
 */
export async function updateSubmissionStatus(id, status, adminNotes = null) {
  const res = await fetch(`${API_BASE}/${id}/status`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status, adminNotes }),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || "Failed to update submission status.");
  }
  return json.data;
}

/**
 * Delete a submission from MongoDB
 * @param {string} id
 */
export async function deleteSubmission(id) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || "Failed to delete submission.");
  }
  return true;
}

export async function retryTeccSubmission(id) {
  const res = await fetch(`${API_BASE}/${id}/sync-tecc`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || "Failed to sync submission with TECC Pulse.");
  }
  return json;
}

export async function syncPendingTeccSubmissions() {
  const res = await fetch(`${API_BASE}/sync-pending-tecc`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || "Failed to sync pending leads with TECC Pulse.");
  }
  return json.data;
}

