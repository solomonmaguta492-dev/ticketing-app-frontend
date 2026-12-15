import { http, HttpResponse } from "msw";
import { mockBookings, mockEvents } from "./data";

// Sample accounts for mock mode: admin@tiketihub.com / admin123 and jane@example.com / secret123
const BASE_USERS = [
  { id: 1, name: "TiketiHub Admin", email: "admin@tiketihub.com", password: "admin123", auth_provider: "email", role: "admin" },
  { id: 2, name: "Jane Wanjiku", email: "jane@example.com", password: "secret123", auth_provider: "email", role: "user" },
];

let users = BASE_USERS.map((user) => ({ ...user }));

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

  http.get("*/bookings/me", () => HttpResponse.json(mockBookings)),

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