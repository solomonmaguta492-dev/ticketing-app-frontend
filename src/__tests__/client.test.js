import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { apiFetch, ApiError } from "../api/client";

describe("apiFetch", () => {
  it("returns the JSON body on success", async () => {
    const events = await apiFetch("/events");
    expect(events.length).toBeGreaterThan(0);
  });

  it("sends the saved token as a bearer header", async () => {
    let authHeader = null;
    server.use(
      http.get("*/auth/me", ({ request }) => {
        authHeader = request.headers.get("Authorization");
        return HttpResponse.json({ id: 1 });
      }),
    );
    localStorage.setItem("token", "abc123");

    await apiFetch("/auth/me");

    expect(authHeader).toBe("Bearer abc123");
  });

  it("throws an ApiError with the backend's message", async () => {
    await expect(apiFetch("/events/999")).rejects.toMatchObject({
      message: "Event not found",
      status: 404,
    });
  });

  it("uses a general message when the backend sends no detail", async () => {
    server.use(http.get("*/events", () => new HttpResponse(null, { status: 500 })));
    await expect(apiFetch("/events")).rejects.toMatchObject({
      message: "Something went wrong. Try again.",
      status: 500,
    });
  });

  it("returns null for an empty 204 response", async () => {
    server.use(http.delete("*/events/1", () => new HttpResponse(null, { status: 204 })));
    expect(await apiFetch("/events/1", { method: "DELETE" })).toBeNull();
  });

  it("explains when the server can't be reached", async () => {
    server.use(http.get("*/events", () => HttpResponse.error()));
    const error = await apiFetch("/events").catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
  });
});