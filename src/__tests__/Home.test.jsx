import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import Home from "../pages/Home";

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
}

describe("Home page", () => {
  it("shows a loading message, then the events", async () => {
    renderHome();
    expect(screen.getByRole("status")).toHaveTextContent("Loading events");
    expect(await screen.findByText("Nairobi Jazz Night")).toBeInTheDocument();
    expect(screen.getByText("Afrobeats Live")).toBeInTheDocument();
  });

  it("filters events by category", async () => {
    const user = userEvent.setup();
    renderHome();
    await screen.findByText("Nairobi Jazz Night");

    await user.click(screen.getByRole("button", { name: "Comedy" }));

    expect(await screen.findByText("Laugh Festival")).toBeInTheDocument();
    expect(screen.queryByText("Nairobi Jazz Night")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Comedy" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("searches events by title", async () => {
    const user = userEvent.setup();
    renderHome();
    await screen.findByText("Nairobi Jazz Night");

    await user.type(screen.getByLabelText("Search events"), "rugby");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(
      await screen.findByText("Rugby Sevens Watch Party"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Nairobi Jazz Night")).not.toBeInTheDocument();
  });

  it("shows a message when nothing matches", async () => {
    const user = userEvent.setup();
    renderHome();
    await screen.findByText("Nairobi Jazz Night");

    await user.type(screen.getByLabelText("Search events"), "zzz");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(
      await screen.findByText(/No events match your search/),
    ).toBeInTheDocument();
  });

  it("shows the error when events can't load", async () => {
    server.use(
      http.get("*/events", () =>
        HttpResponse.json({ detail: "Server is down" }, { status: 500 }),
      ),
    );
    renderHome();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Server is down",
    );
  });
});
