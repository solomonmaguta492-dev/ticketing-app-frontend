
import { apiFetch } from "./client";

export function register(name, email, password) {
  return apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

// The backend login expects form fields, with the email sent as "username"
export function login(email, password) {
  const form = new URLSearchParams({ username: email, password });
  return apiFetch("/auth/login", { method: "POST", body: form });
}

export function getMe() {
  return apiFetch("/auth/me");
}