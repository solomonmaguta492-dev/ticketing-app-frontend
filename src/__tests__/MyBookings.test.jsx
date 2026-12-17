import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import MyBookings from "../pages/MyBookings";

function renderPage() {
  return render(
    <MemoryRouter>
      <MyBookings />
    </MemoryRouter>,
  );
}

describe("My bookings page", () => {
  it("lists the user's bookings with their status", async () => {
    renderPage();

    const jazz = await screen.findByRole("article", { name: "Nairobi Jazz Night" });
    expect(within(jazz).getByText("Confirmed")).toBeInTheDocument();
    expect(within(jazz).getByText(/2 tickets/)).toHaveTextContent("KES 3,000");

    const meetup = screen.getByRole("article", { name: "React Devs Meetup" });
    expect(within(meetup).getByText("Cancelled")).toBeInTheDocument();
    expect(within(meetup).queryByRole("button")).not.toBeInTheDocument();
  });

  it("cancels a booking after asking to confirm", async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole("article", { name: "Nairobi Jazz Night" });

    await user.click(screen.getByRole("button", { name: "Cancel booking for Nairobi Jazz Night" }));
    await user.click(screen.getByRole("button", { name: "Yes, cancel" }));

    const jazz = screen.getByRole("article", { name: "Nairobi Jazz Night" });
    expect(await within(jazz).findByText("Cancelled")).toBeInTheDocument();
    expect(within(jazz).queryByRole("button")).not.toBeInTheDocument();
  });

  it("keeps the booking when the user changes their mind", async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole("article", { name: "Nairobi Jazz Night" });

    await user.click(screen.getByRole("button", { name: "Cancel booking for Nairobi Jazz Night" }));
    await user.click(screen.getByRole("button", { name: "Keep booking" }));

    const jazz = screen.getByRole("article", { name: "Nairobi Jazz Night" });
    expect(within(jazz).getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel booking for Nairobi Jazz Night" })).toBeInTheDocument();
  });

  it("shows a message when cancelling fails", async () => {
    server.use(
      http.post("*/bookings/:bookingId/cancel", () =>
        HttpResponse.json({ detail: "Could not cancel this booking" }, { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole("article", { name: "Nairobi Jazz Night" });

    await user.click(screen.getByRole("button", { name: "Cancel booking for Nairobi Jazz Night" }));
    await user.click(screen.getByRole("button", { name: "Yes, cancel" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not cancel this booking");
  });

  it("shows a friendly message when there are no bookings", async () => {
    server.use(http.get("*/bookings/me", () => HttpResponse.json([])));
    renderPage();

    expect(await screen.findByText("You haven't booked any events yet.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Find an event" })).toHaveAttribute("href", "/");
  });

  it("shows the error when bookings can't load", async () => {
    server.use(
      http.get("*/bookings/me", () => HttpResponse.json({ detail: "Server is down" }, { status: 500 })),
    );
    renderPage();

    expect(await screen.findByRole("alert")).toHaveTextContent("Server is down");
  });

  it("works when the backend sends the event as a nested object", async () => {
    server.use(
      http.get("*/bookings/me", () =>
        HttpResponse.json([
          {
            id: 9,
            event_id: 5,
            quantity: 1,
            total_price: "800.00",
            status: "confirmed",
            event: { title: "Nyama Choma Food Fest", venue: "Carnivore", date: "2027-01-17T12:00:00" },
          },
        ]),
      ),
    );
    renderPage();

    const food = await screen.findByRole("article", { name: "Nyama Choma Food Fest" });
    expect(within(food).getByText(/Carnivore/)).toBeInTheDocument();
  });
});