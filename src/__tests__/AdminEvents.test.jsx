import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import AdminEvents from "../pages/AdminEvents";

function renderList() {
  return render(
    <MemoryRouter>
      <AdminEvents />
    </MemoryRouter>,
  );
}

describe("Admin events page", () => {
  it("lists events with edit links and a create button", async () => {
    renderList();

    expect(await screen.findByText("Nairobi Jazz Night")).toBeInTheDocument();
    expect(screen.getByText("Afrobeats Live")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create event" })).toHaveAttribute("href", "/admin/events/new");
    expect(screen.getByRole("link", { name: "Edit Nairobi Jazz Night" })).toHaveAttribute(
      "href",
      "/admin/events/1/edit",
    );
  });

  it("asks before deleting and removes the event", async () => {
    server.use(http.delete("*/events/:eventId", () => new HttpResponse(null, { status: 204 })));
    const user = userEvent.setup();
    renderList();
    await screen.findByText("Nairobi Jazz Night");

    await user.click(screen.getByRole("button", { name: "Delete Nairobi Jazz Night" }));
    await user.click(screen.getByRole("button", { name: "Yes, delete" }));

    expect(await screen.findByText("Afrobeats Live")).toBeInTheDocument();
    expect(screen.queryByText("Nairobi Jazz Night")).not.toBeInTheDocument();
  });

  it("keeps the event when the delete is cancelled", async () => {
    const user = userEvent.setup();
    renderList();
    await screen.findByText("Nairobi Jazz Night");

    await user.click(screen.getByRole("button", { name: "Delete Nairobi Jazz Night" }));
    await user.click(screen.getByRole("button", { name: "Keep event" }));

    expect(screen.getByText("Nairobi Jazz Night")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete Nairobi Jazz Night" })).toBeInTheDocument();
  });

  it("shows the backend's message when an event with bookings can't be deleted", async () => {
    server.use(
      http.delete("*/events/:eventId", () =>
        HttpResponse.json({ detail: "Cannot delete an event that has bookings" }, { status: 409 }),
      ),
    );
    const user = userEvent.setup();
    renderList();
    await screen.findByText("Nairobi Jazz Night");

    await user.click(screen.getByRole("button", { name: "Delete Nairobi Jazz Night" }));
    await user.click(screen.getByRole("button", { name: "Yes, delete" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Cannot delete an event that has bookings");
    expect(screen.getByText("Nairobi Jazz Night")).toBeInTheDocument();
  });

  it("shows the error when events can't load", async () => {
    server.use(
      http.get("*/events", () => HttpResponse.json({ detail: "Server is down" }, { status: 500 })),
    );
    renderList();

    expect(await screen.findByRole("alert")).toHaveTextContent("Server is down");
  });
});