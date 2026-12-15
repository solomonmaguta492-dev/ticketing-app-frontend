import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import EventCard from "../components/EventCard";
import { mockEvents } from "../mocks/data";

function renderCard(event) {
  return render(
    <MemoryRouter>
      <EventCard event={event} />
    </MemoryRouter>,
  );
}

describe("EventCard", () => {
  it("shows the title, price and a link to the event", () => {
    renderCard(mockEvents[0]);
    expect(screen.getByRole("heading", { name: "Nairobi Jazz Night" })).toBeInTheDocument();
    expect(screen.getByText("KES 1,500")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View Nairobi Jazz Night" })).toHaveAttribute(
      "href",
      "/events/1",
    );
  });

  it("shows Free for a free event", () => {
    renderCard(mockEvents[1]);
    expect(screen.getByText("Free")).toBeInTheDocument();
  });

  it("shows a sold out label when no tickets are left", () => {
    renderCard(mockEvents[2]);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
  });

  it("shows the image when the event has one", () => {
    const { container } = renderCard({ ...mockEvents[0], image_url: "https://example.com/jazz.jpg" });
    expect(container.querySelector("img")).toHaveAttribute("src", "https://example.com/jazz.jpg");
  });
});