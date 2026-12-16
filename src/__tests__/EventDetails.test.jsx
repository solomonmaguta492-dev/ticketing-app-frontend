import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import EventDetails from "../pages/EventDetails";

function renderDetails(eventId) {
  return render(
    <MemoryRouter initialEntries={[`/events/${eventId}`]}>
      <Routes>
        <Route path="/events/:eventId" element={<EventDetails />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Event details page", () => {
  it("shows the event and its tickets left", async () => {
    renderDetails(1);
    expect(
      await screen.findByRole("heading", { name: "Nairobi Jazz Night" }),
    ).toBeInTheDocument();
    expect(screen.getByText("58 tickets left")).toBeInTheDocument();
    expect(screen.getByText("Alliance Française")).toBeInTheDocument();
  });

  it("changes the ticket count and the total", async () => {
    const user = userEvent.setup();
    renderDetails(1);
    await screen.findByRole("heading", { name: "Nairobi Jazz Night" });

    await user.click(screen.getByRole("button", { name: "More tickets" }));
    await user.click(screen.getByRole("button", { name: "More tickets" }));

    expect(screen.getByTestId("quantity")).toHaveTextContent("3");
    const bookLink = screen.getByRole("link", { name: /Book 3 tickets/ });
    expect(bookLink).toHaveTextContent("KES 4,500");
    expect(bookLink).toHaveAttribute("href", "/events/1/book?quantity=3");

    await user.click(screen.getByRole("button", { name: "Fewer tickets" }));
    expect(screen.getByTestId("quantity")).toHaveTextContent("2");
  });

  it("never goes below one ticket", async () => {
    const user = userEvent.setup();
    renderDetails(1);
    await screen.findByRole("heading", { name: "Nairobi Jazz Night" });

    await user.click(screen.getByRole("button", { name: "Fewer tickets" }));

    expect(screen.getByTestId("quantity")).toHaveTextContent("1");
    expect(
      screen.getByRole("link", { name: /Book 1 ticket/ }),
    ).toBeInTheDocument();
  });

  it("never goes above ten tickets", async () => {
    const user = userEvent.setup();
    renderDetails(1);
    await screen.findByRole("heading", { name: "Nairobi Jazz Night" });

    for (let i = 0; i < 12; i += 1) {
      await user.click(screen.getByRole("button", { name: "More tickets" }));
    }

    expect(screen.getByTestId("quantity")).toHaveTextContent("10");
  });

  it("shows sold out instead of the booking box", async () => {
    renderDetails(3);
    expect(
      await screen.findByText("This event is sold out."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "More tickets" }),
    ).not.toBeInTheDocument();
  });

  it("shows a message for an event that doesn't exist", async () => {
    renderDetails(999);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This event doesn't exist.",
    );
    expect(
      screen.getByRole("link", { name: "Back to events" }),
    ).toBeInTheDocument();
  });

  it("shows the server's message for other errors", async () => {
    server.use(
      http.get("*/events/:eventId", () =>
        HttpResponse.json({ detail: "Server is down" }, { status: 500 }),
      ),
    );
    renderDetails(1);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Server is down",
    );
  });

  it("shows the event image when there is one", async () => {
    server.use(
      http.get("*/events/:eventId", () =>
        HttpResponse.json({
          id: "7",
          title: "Photo Walk",
          description: "A walk through the city.",
          venue: "CBD",
          category: "Art",
          date: "2027-02-01T09:00:00",
          price: "300.00",
          total_tickets: 20,
          tickets_left: 5,
          image_url: "https://example.com/walk.jpg",
          created_by: "1",
          created_at: "2026-12-01T10:00:00",
        }),
      ),
    );
    const { container } = renderDetails(7);
    await screen.findByRole("heading", { name: "Photo Walk" });
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "https://example.com/walk.jpg",
    );
  });
});
