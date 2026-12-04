import { authClient } from "./auth-client";

function getServerApiBaseUrl() {
  const configured =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "production"
      ? "https://social-dev-platform-server.vercel.app"
      : "http://localhost:5000");

  return configured.trim().replace(/\/+$/, "");
}

function buildApiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  // Browser requests route through our Next.js same-origin proxy to avoid CORS/preview-origin issues
  if (typeof window !== "undefined") {
    const proxiedPath = normalizedPath.replace(/^\/api(?=\/|$)/, "");
    return `/api/backend${proxiedPath}`;
  }

  return `${getServerApiBaseUrl()}${normalizedPath}`;
}

export class ApiError extends Error {
  constructor(message, status = 500, errors = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

// Keep JWT only in memory (never localStorage) and reuse until shortly before expiry
let cachedToken = null;
let cachedTokenExpMs = 0;
let inFlightTokenRequest = null;

function decodeJwtExpMs(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return 0;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payloadJson = atob(padded);
    const payload = JSON.parse(payloadJson);
    return typeof payload?.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function clearAuthTokenCache() {
  cachedToken = null;
  cachedTokenExpMs = 0;
  inFlightTokenRequest = null;
}

async function fetchFreshJwtToken() {
  if (inFlightTokenRequest) {
    return inFlightTokenRequest;
  }

  inFlightTokenRequest = (async () => {
    try {
      const { data, error } = await authClient.token();
      if (error || !data?.token) {
        clearAuthTokenCache();
        throw new ApiError(
          error?.message || "Your session could not be verified. Please sign in again.",
          401
        );
      }

      cachedToken = data.token;
      cachedTokenExpMs = decodeJwtExpMs(data.token);
      return data.token;
    } finally {
      inFlightTokenRequest = null;
    }
  })();

  return inFlightTokenRequest;
}

async function getValidJwtToken({ forceRefresh = false } = {}) {
  const now = Date.now();
  const bufferMs = 30 * 1000;

  if (!forceRefresh && cachedToken && cachedTokenExpMs - now > bufferMs) {
    return cachedToken;
  }

  return fetchFreshJwtToken();
}

async function parseJsonResponse(response) {
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const message =
      body?.message ||
      (response.status === 401
        ? "Authentication required. Please sign in again."
        : response.status === 403
          ? "You do not have permission to perform this action."
          : response.status === 404
            ? "The requested resource was not found."
            : "Something went wrong while communicating with the server.");
    throw new ApiError(message, response.status, body?.errors ?? null);
  }

  return body;
}

async function publicRequest(path, options = {}) {
  const url = buildApiUrl(path);
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  return parseJsonResponse(response);
}

async function protectedRequest(path, options = {}) {
  const url = buildApiUrl(path);
  let token = await getValidJwtToken();

  let response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });

  // If token was rejected as expired/invalid, clear cache and retry once with a fresh token
  if (response.status === 401) {
    clearAuthTokenCache();
    token = await getValidJwtToken({ forceRefresh: true });
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return parseJsonResponse(response);
}

// Public endpoints
export async function getApiHealth() {
  return publicRequest("/api/health", { cache: "no-store" });
}

export async function getRecentEvents() {
  const result = await publicRequest("/api/events/recent", { cache: "no-store" });
  return result?.data?.events ?? [];
}

export async function getUpcomingEvents({ page = 1, limit = 9 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const result = await publicRequest(`/api/events?${params.toString()}`, {
    cache: "no-store",
  });
  return {
    events: result?.data?.events ?? [],
    pagination: result?.data?.pagination ?? {
      totalEvents: 0,
      currentPage: page,
      totalPages: 0,
      limit,
    },
  };
}

export async function getEventById(id) {
  const result = await publicRequest(`/api/events/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  return result?.data?.event ?? null;
}

export async function getEventParticipantCount(eventId) {
  const result = await publicRequest(`/api/joins/count/${encodeURIComponent(eventId)}`, {
    cache: "no-store",
  });
  return result?.data?.participantCount ?? 0;
}

// Protected endpoints
export async function getMyCreatedEvents() {
  const result = await protectedRequest("/api/events/my-events", { method: "GET" });
  return result?.data?.events ?? [];
}

export async function createEvent(payload) {
  const result = await protectedRequest("/api/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return result?.data?.event ?? null;
}

export async function updateEvent(id, payload) {
  const result = await protectedRequest(`/api/events/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return result?.data?.event ?? null;
}

export async function deleteEvent(id) {
  const result = await protectedRequest(`/api/events/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return result?.data ?? null;
}

export async function joinEvent(eventId) {
  const result = await protectedRequest(`/api/joins/${encodeURIComponent(eventId)}`, {
    method: "POST",
  });
  return result?.data?.joinedEvent ?? null;
}

export async function getMyJoinedEvents() {
  const result = await protectedRequest("/api/joins/my-events", { method: "GET" });
  return result?.data?.joinedEvents ?? [];
}
