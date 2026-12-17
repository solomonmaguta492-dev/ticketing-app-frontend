import { auth } from "../../firebase";

export const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Firebase gives a fresh login token; tests and mocks fall back to the saved one
async function getToken() {
  const user = auth?.currentUser;
  if (user && typeof user.getIdToken === "function") {
    try {
      return await user.getIdToken();
    } catch {
      return localStorage.getItem("token");
    }
  }
  return localStorage.getItem("token");
}

export async function apiFetch(path, options = {}) {
  const token = await getToken();
  const headers = {
    ...(typeof options.body === "string" ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError("Can't reach the server. Check that the backend is running.", 0);
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = typeof data?.detail === "string" ? data.detail : "Something went wrong. Try again.";
    throw new ApiError(detail, response.status);
  }
  return data;
}