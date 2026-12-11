/** Thin fetch wrapper around the FastAPI backend. */

const BASE_URL = import.meta.env.VITE_API_URL ?? "";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

function readDetail(payload) {
  const detail = payload?.detail;
  if (Array.isArray(detail)) {
    // FastAPI validation errors arrive as a list of {loc, msg}.
    return detail.map((item) => item.msg ?? String(item)).join(", ");
  }
  return detail ?? "Something went wrong. Please try again.";
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && authToken) headers.Authorization = `Bearer ${authToken}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running?", 0);
  }

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(readDetail(payload), response.status);
  return payload;
}

function toQuery(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) search.set(key, value);
  });
  const queryString = search.toString();
  return queryString ? `?${queryString}` : "";
}

export const api = {
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload, auth: false }),
  login: (payload) => request("/api/auth/login", { method: "POST", body: payload, auth: false }),
  me: () => request("/api/auth/me"),

  listEvents: () => request("/api/events"),
  searchEvents: (filters) => request(`/api/events/search${toQuery(filters)}`),

  createEvent: (payload) => request("/api/events", { method: "POST", body: payload }),
  updateEvent: (id, payload) => request(`/api/events/${id}`, { method: "PUT", body: payload }),
  deleteEvent: (id) => request(`/api/events/${id}`, { method: "DELETE" }),
  addSeats: (id, seats) => request(`/api/events/${id}/add-seats`, { method: "POST", body: { seats } }),

  book: (id, tickets) => request(`/api/events/${id}/book`, { method: "POST", body: { tickets } }),
  myBookings: () => request("/api/bookings/me"),
  cancelBooking: (id) => request(`/api/bookings/${id}/cancel`, { method: "POST" }),
};
