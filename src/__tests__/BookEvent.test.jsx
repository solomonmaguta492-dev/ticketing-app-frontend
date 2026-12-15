import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import BookEvent from "../pages/BookEvent";

function renderBooking(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/events/:eventId/book" element={<BookEvent />} />
        <Route path="/my-bookings" element={<p>My bookings page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Book tickets page", () => {
  it("shows the event and starts with the quantity from the link", async () => {
    renderBooking("/events/1/book?quantity=3");

    expect(await screen.findByRole("heading", { name: "Nairobi Jazz Night" })).toBeInTheDocument();
    expect(screen.getByTestId("quantity")).toHaveTextContent("3");
    expect(screen.getByTestId("total")).toHaveTextContent("KES 4,500");
  });

  it("caps a large quantity at ten", async () => {
    renderBooking("/events/1/book?quantity=50");
    await screen.findByRole("heading", { name: "Nairobi Jazz Night" });

    expect(screen.getByTestId("quantity")).toHaveTextContent("10");
  });

  it("starts at one when the quantity in the link is not a number", async () => {
    renderBooking("/events/1/book?quantity=abc");
    await screen.findByRole("heading", { name: "Nairobi Jazz Night" });

    expect(screen.getByTestId("quantity")).toHaveTextContent("1");
  });

  it("changes the quantity and total with the buttons", async () => {
    const user = userEvent.setup();
    renderBooking("/events/1/book");
    await screen.findByRole("heading", { name: "Nairobi Jazz Night" });

    await user.click(screen.getByRole("button", { name: "More tickets" }));
    expect(screen.getByTestId("total")).toHaveTextContent("KES 3,000");

    await user.click(screen.getByRole("button", { name: "Fewer tickets" }));
    await user.click(screen.getByRole("button", { name: "Fewer tickets" }));
    expect(screen.getByTestId("quantity")).toHaveTextContent("1");
  });

  it("confirms the booking and links to my bookings", async () => {
    const user = userEvent.setup();
    renderBooking("/events/1/book?quantity=3");
    await screen.findByRole("heading", { name: "Nairobi Jazz Night" });

    await user.click(screen.getByRole("button", { name: "Confirm booking" }));

    expect(await screen.findByRole("heading", { name: "Booking confirmed" })).toBeInTheDocument();
    expect(screen.getByText(/3 tickets for Nairobi Jazz Night/)).toHaveTextContent("KES 4,500");

    await user.click(screen.getByRole("link", { name: "View my bookings" }));
    expect(screen.getByText("My bookings page")).toBeInTheDocument();
  });

  it("shows the backend's message when booking fails", async () => {
    server.use(
      http.post("*/bookings", () =>
        HttpResponse.json({ detail: "Not enough tickets left" }, { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderBooking("/events/1/book");
    await screen.findByRole("heading", { name: "Nairobi Jazz Night" });

    await user.click(screen.getByRole("button", { name: "Confirm booking" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Not enough tickets left");
    expect(screen.getByRole("button", { name: "Confirm booking" })).toBeEnabled();
  });

  it("says when the event is sold out", async () => {
    renderBooking("/events/3/book");

    expect(await screen.findByText("Sorry, this event is sold out.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Confirm booking" })).not.toBeInTheDocument();
  });

  it("shows a message for an event that doesn't exist", async () => {
    renderBooking("/events/999/book");

    expect(await screen.findByRole("alert")).toHaveTextContent("This event doesn't exist.");
  });

  it("shows other loading errors", async () => {
    server.use(
      http.get("*/events/:eventId", () =>
        HttpResponse.json({ detail: "Server is down" }, { status: 500 }),
      ),
    );
    renderBooking("/events/1/book");

    expect(await screen.findByRole("alert")).toHaveTextContent("Server is down");
  });
});