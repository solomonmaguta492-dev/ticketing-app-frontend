import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { AuthProvider } from "../context/AuthContext";
import App from "../App";

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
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

  it("shows the login page", () => {
    renderAt("/login");
    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });

  it("sends logged-out visitors from my bookings to login", () => {
    renderAt("/my-bookings");
    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });

  it("shows my bookings to a logged-in user", async () => {
    localStorage.setItem("token", "mock-token-2");
    renderAt("/my-bookings");
    expect(await screen.findByRole("heading", { name: "My bookings" })).toBeInTheDocument();
    expect(await screen.findByRole("article", { name: "Nairobi Jazz Night" })).toBeInTheDocument();
  });

  it("shows the booking page to a logged-in user", async () => {
    localStorage.setItem("token", "mock-token-2");
    renderAt("/events/1/book");
    expect(await screen.findByRole("button", { name: "Confirm booking" })).toBeInTheDocument();
  });

  it("shows page not found for unknown addresses", () => {
    renderAt("/nowhere");
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});