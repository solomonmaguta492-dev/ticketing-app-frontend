
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { AuthProvider } from "../context/AuthContext";
import Register from "../pages/Register";

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={["/register"]}>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

async function fillForm(user, { name, email, password, confirm }) {
  if (name) await user.type(screen.getByLabelText("Full name"), name);
  if (email) await user.type(screen.getByLabelText("Email"), email);
  if (password) await user.type(screen.getByLabelText("Password"), password);
  if (confirm) await user.type(screen.getByLabelText("Confirm password"), confirm);
  await user.click(screen.getByRole("button", { name: "Create account" }));
}

describe("Register page", () => {
  it("asks for every field", async () => {
    const user = userEvent.setup();
    renderRegister();

    await fillForm(user, { name: "Amina" });

    expect(screen.getByRole("alert")).toHaveTextContent("Fill in every field.");
  });

  it("rejects a password shorter than 6 characters", async () => {
    const user = userEvent.setup();
    renderRegister();

    await fillForm(user, { name: "Amina", email: "amina@example.com", password: "abc", confirm: "abc" });

    expect(screen.getByRole("alert")).toHaveTextContent("Password must be at least 6 characters.");
  });

  it("rejects passwords that don't match", async () => {
    const user = userEvent.setup();
    renderRegister();

    await fillForm(user, { name: "Amina", email: "amina@example.com", password: "secret123", confirm: "secret456" });

    expect(screen.getByRole("alert")).toHaveTextContent("Passwords don't match.");
  });

  it("shows the backend's message for an email already in use", async () => {
    const user = userEvent.setup();
    renderRegister();

    await fillForm(user, { name: "Jane", email: "jane@example.com", password: "secret123", confirm: "secret123" });

    expect(await screen.findByRole("alert")).toHaveTextContent("Email is already registered");
  });

  it("creates the account, logs in and goes home", async () => {
    const user = userEvent.setup();
    renderRegister();

    await fillForm(user, { name: "Amina Otieno", email: "amina@example.com", password: "secret123", confirm: "secret123" });

    expect(await screen.findByText("Home page")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("mock-token-3");
  });

  it("links to the login page", () => {
    renderRegister();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
  });
});