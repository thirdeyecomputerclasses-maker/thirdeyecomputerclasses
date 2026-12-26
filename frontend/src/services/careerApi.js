/**
 * Careers API Service
 * Manages ThirdEye internal career openings from MongoDB / Express API.
 */
import { CAREER_OPENINGS, getCareerBySlug as getLocalCareerBySlug } from "../pages/careers/careersData";
import { getAuthHeaders } from "./authApi";

const getCleanBaseUrl = () => {
  const envUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
  if (envUrl) {
    return envUrl.endsWith("/api") ? envUrl.slice(0, -4) : envUrl;
  }
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ) {
    return "http://localhost:5000";
  }
  return "";
};

const BASE_URL = getCleanBaseUrl();
const API_BASE = `${BASE_URL}/api/careers`;

export async function getCareers(params = {}) {
  try {
    const url = new URL(API_BASE, typeof window !== "undefined" ? window.location.origin : "http://localhost:5000");

    if (params.department && params.department !== "all") {
      url.searchParams.set("department", params.department);
    }
    if (params.employmentType && params.employmentType !== "all") {
      url.searchParams.set("employmentType", params.employmentType);
    }
    if (params.branchLocation && params.branchLocation !== "all") {
      url.searchParams.set("branchLocation", params.branchLocation);
    }
    if (params.search) {
      url.searchParams.set("search", params.search);
    }
    if (params.activeOnly) {
      url.searchParams.set("activeOnly", "true");
    }

    const res = await fetch(url.toString());
    if (!res.ok) {
      throw new Error(`HTTP error ${res.status}`);
    }
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.warn("Careers API unreachable, falling back to local seed data:", err.message);
    return CAREER_OPENINGS;
  }
}

export async function getCareerBySlug(identifier) {
  try {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(identifier)}`);
    if (!res.ok) {
      throw new Error(`HTTP error ${res.status}`);
    }
    const json = await res.json();
    return json.data || getLocalCareerBySlug(identifier);
  } catch (err) {
    return getLocalCareerBySlug(identifier);
  }
}

export async function createCareer(careerData) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(careerData),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || "Failed to create career opening");
  }
  return json.data;
}

export async function updateCareer(id, careerData) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(careerData),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || "Failed to update career opening");
  }
  return json.data;
}

export async function deleteCareer(id) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || "Failed to delete career opening");
  }
  return true;
}
