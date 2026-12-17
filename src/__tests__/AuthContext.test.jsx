
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { AuthProvider, useAuth } from "../context/AuthContext";

function Consumer() {
  const { user, loading, isAdmin, login, register, logout } = useAuth();
  const [error, setError] = useState("");

  if (loading) return <p>Loading</p>;

  return (
    <div>
      <p>{user ? `Logged in as ${user.name}` : "Logged out"}</p>
      {isAdmin && <p>Admin</p>}
      {error && <p role="alert">{error}</p>}
      <button onClick={() => login("jane@example.com", "secret123").catch((e) => setError(e.message))}>
        Log in Jane
      </button>
      <button onClick={() => login("jane@example.com", "wrong").catch((e) => setError(e.message))}>
        Wrong password
      </button>
      <button onClick={() => register("Amina Otieno", "amina@example.com", "secret123")}>
        Register Amina
      </button>
      <button onClick={logout}>Log out</button>
    </div>
  );
}

function renderWithAuth() {
  return render(
    <AuthProvider>
      <Consumer />
    </AuthProvider>,
  );
}

describe("AuthContext", () => {
  it("starts logged out when there is no saved token", () => {
    renderWithAuth();
    expect(screen.getByText("Logged out")).toBeInTheDocument();
  });

  it("logs in, saves the token and loads the user", async () => {
    const user = userEvent.setup();
    renderWithAuth();

    await user.click(screen.getByRole("button", { name: "Log in Jane" }));

    expect(await screen.findByText("Logged in as Jane Wanjiku")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("mock-token-2");
  });

  it("shows the error for a wrong password", async () => {
    const user = userEvent.setup();
    renderWithAuth();

    await user.click(screen.getByRole("button", { name: "Wrong password" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect email or password");
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("registers a new user and logs them in", async () => {
    const user = userEvent.setup();
    renderWithAuth();

    await user.click(screen.getByRole("button", { name: "Register Amina" }));

    expect(await screen.findByText("Logged in as Amina Otieno")).toBeInTheDocument();
  });

  it("logs out and removes the token", async () => {
    const user = userEvent.setup();
    renderWithAuth();
    await user.click(screen.getByRole("button", { name: "Log in Jane" }));
    await screen.findByText("Logged in as Jane Wanjiku");

    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(screen.getByText("Logged out")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("restores the user from a saved token", async () => {
    localStorage.setItem("token", "mock-token-1");
    renderWithAuth();

    expect(screen.getByText("Loading")).toBeInTheDocument();
    expect(await screen.findByText("Logged in as TiketiHub Admin")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("clears a saved token that no longer works", async () => {
    localStorage.setItem("token", "expired-token");
    renderWithAuth();

    expect(await screen.findByText("Logged out")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("complains when used outside AuthProvider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Consumer />)).toThrow("useAuth must be used inside AuthProvider");
    spy.mockRestore();
  });
});