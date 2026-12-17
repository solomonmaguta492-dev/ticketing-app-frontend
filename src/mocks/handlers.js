import { http, HttpResponse } from "msw";
import { mockBookings, mockEvents } from "./data";

// Sample accounts for mock mode: admin@tiketihub.com / admin123 and jane@example.com / secret123
const BASE_USERS = [
  { id: 1, name: "TiketiHub Admin", email: "admin@tiketihub.com", password: "admin123", auth_provider: "email", role: "admin" },
  { id: 2, name: "Jane Wanjiku", email: "jane@example.com", password: "secret123", auth_provider: "email", role: "user" },
];

let users = BASE_USERS.map((user) => ({ ...user }));


let bookings = mockBookings.map((booking) => ({ ...booking }));

export function resetMockBookings() {
  bookings = mockBookings.map((booking) => ({ ...booking }));
}

export function resetMockUsers() {
  users = BASE_USERS.map((user) => ({ ...user }));
}

function publicUser(user) {
  const { password: _password, ...rest } = user;
  return rest;
}

// Fake versions of the backend endpoints, matching the real response shapes
export const handlers = [
  http.get("*/events", ({ request }) => {
    const url = new URL(request.url);
    const category = url.searchParams.get("category");
    const search = url.searchParams.get("search");

    let events = [...mockEvents];
    if (category) {
      events = events.filter((e) => e.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const term = search.toLowerCase();
      events = events.filter(
        (e) => e.title.toLowerCase().includes(term) || e.venue.toLowerCase().includes(term),
      );
    }
    events.sort((a, b) => new Date(a.date) - new Date(b.date));
    return HttpResponse.json(events);
  }),

  http.get("*/events/:eventId", ({ params }) => {
    const event = mockEvents.find((e) => e.id === Number(params.eventId));
    if (!event) {
      return HttpResponse.json({ detail: "Event not found" }, { status: 404 });
    }
    return HttpResponse.json(event);
  }),

  http.get("*/bookings/me", () => HttpResponse.json(bookings)),

  http.post("*/bookings", async ({ request }) => {
    const { event_id: eventId, quantity } = await request.json();
    const event = mockEvents.find((e) => e.id === Number(eventId));
    if (!event) {
      return HttpResponse.json({ detail: "Event not found" }, { status: 404 });
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return HttpResponse.json({ detail: "You can book between 1 and 10 tickets" }, { status: 422 });
    }
    if (event.tickets_left < quantity) {
      return HttpResponse.json({ detail: "Not enough tickets left" }, { status: 400 });
    }
    const booking = {
      id: bookings.length + 1,
      user_id: 2,
      event_id: event.id,
      quantity,
      total_price: (Number(event.price) * quantity).toFixed(2),
      status: "confirmed",
      created_at: new Date().toISOString(),
      event_title: event.title,
      event_venue: event.venue,
      event_date: event.date,
    };
    bookings = [booking, ...bookings];
    return HttpResponse.json(booking, { status: 201 });
  }),

  http.post("*/bookings/:bookingId/cancel", ({ params }) => {
    const booking = bookings.find((b) => b.id === Number(params.bookingId));
    if (!booking) {
      return HttpResponse.json({ detail: "Booking not found" }, { status: 404 });
    }
    if (booking.status === "cancelled") {
      return HttpResponse.json({ detail: "Booking is already cancelled" }, { status: 400 });
    }
    booking.status = "cancelled";
    return HttpResponse.json(booking);
  }),

  http.post("*/auth/register", async ({ request }) => {
    const { name, email, password } = await request.json();
    const cleanEmail = String(email).trim().toLowerCase();
    if (users.some((u) => u.email === cleanEmail)) {
      return HttpResponse.json({ detail: "Email is already registered" }, { status: 400 });
    }
    const user = { id: users.length + 1, name, email: cleanEmail, password, auth_provider: "email", role: "user" };
    users.push(user);
    return HttpResponse.json(publicUser(user), { status: 201 });
  }),

  http.post("*/auth/login", async ({ request }) => {
    const form = new URLSearchParams(await request.text());
    const email = (form.get("username") || "").trim().toLowerCase();
    const user = users.find((u) => u.email === email && u.password === form.get("password"));
    if (!user) {
      return HttpResponse.json({ detail: "Incorrect email or password" }, { status: 401 });
    }
    return HttpResponse.json({ access_token: `mock-token-${user.id}`, token_type: "bearer" });
  }),

  http.get("*/auth/me", ({ request }) => {
    const header = request.headers.get("Authorization") || "";
    const id = Number(header.replace("Bearer mock-token-", ""));
    const user = users.find((u) => u.id === id);
    if (!user) {
      return HttpResponse.json({ detail: "Invalid or expired token" }, { status: 401 });
    }
    return HttpResponse.json(publicUser(user));
  }),
];