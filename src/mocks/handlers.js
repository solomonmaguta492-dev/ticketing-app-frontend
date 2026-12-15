import { http, HttpResponse } from "msw";
import { mockBookings, mockEvents } from "./data";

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
];