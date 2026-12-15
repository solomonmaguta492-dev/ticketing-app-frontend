import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../App";

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App routes", () => {
  it("shows the home page with the navbar and footer", async () => {
    renderAt("/");
    expect(await screen.findByText("Nairobi Jazz Night")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByText(/© 2026 TiketiHub/)).toBeInTheDocument();
  });

  it("shows a placeholder for pages still being built", () => {
    renderAt("/my-bookings");
    expect(screen.getByRole("heading", { name: "My bookings" })).toBeInTheDocument();
    expect(screen.getByText("This page is being built by Korir.")).toBeInTheDocument();
  });

  it("shows page not found for unknown addresses", () => {
    renderAt("/nowhere");
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});