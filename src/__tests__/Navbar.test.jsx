import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function renderNavbar() {
  return render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>,
  );
}

describe("Navbar", () => {
  it("shows the brand and the main links", () => {
    renderNavbar();
    expect(screen.getByText("TiketiHub")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Events" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Sign in" }).length).toBeGreaterThan(0);
  });

  it("opens and closes the mobile menu", async () => {
    const user = userEvent.setup();
    renderNavbar();

    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("mobile-menu")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close menu" }));
    expect(document.getElementById("mobile-menu")).not.toBeInTheDocument();
  });

  it("closes the mobile menu after choosing a link", async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const menu = document.getElementById("mobile-menu");
    await user.click(menu.querySelector("a"));

    expect(document.getElementById("mobile-menu")).not.toBeInTheDocument();
  });
});

describe("Footer", () => {
  it("shows the copyright line", () => {
    render(<Footer />);
    expect(screen.getByText(/TiketiHub/)).toBeInTheDocument();
  });
});