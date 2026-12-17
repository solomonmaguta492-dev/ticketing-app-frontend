import { apiFetch } from "./client";

export function getEvents({ category, search } = {}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (search) params.set("search", search);
  const query = params.toString();
  return apiFetch(`/events${query ? `?${query}` : ""}`);
}

export function getEvent(eventId) {
  return apiFetch(`/events/${eventId}`);
}

export function createEvent(data) {
  return apiFetch("/events", { method: "POST", body: JSON.stringify(data) });
}

export function updateEvent(eventId, data) {
  return apiFetch(`/events/${eventId}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteEvent(eventId) {
  return apiFetch(`/events/${eventId}`, { method: "DELETE" });
}