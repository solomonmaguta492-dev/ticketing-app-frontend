import { apiFetch } from "./client";

export function createBooking(eventId, quantity) {
  return apiFetch("/bookings", {
    method: "POST",
    body: JSON.stringify({ event_id: Number(eventId), quantity }),
  });
}

export function getMyBookings() {
  return apiFetch("/bookings/me");
}

export function cancelBooking(bookingId) {
  return apiFetch(`/bookings/${bookingId}/cancel`, { method: "POST" });
}