
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { AuthProvider } from "../context/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <p>Secret bookings</p>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <p>Admin area</p>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  it("sends logged-out visitors to the login page", () => {
    renderAt("/my-bookings");
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("shows a checking message, then the page, for a logged-in user", async () => {
    localStorage.setItem("token", "mock-token-2");
    renderAt("/my-bookings");

    expect(screen.getByRole("status")).toHaveTextContent("Checking your account");
    expect(await screen.findByText("Secret bookings")).toBeInTheDocument();
  });

  it("blocks admin pages for normal users", async () => {
    localStorage.setItem("token", "mock-token-2");
    renderAt("/admin");

    expect(await screen.findByRole("heading", { name: "Admins only" })).toBeInTheDocument();
    expect(screen.queryByText("Admin area")).not.toBeInTheDocument();
  });

  it("shows admin pages to admins", async () => {
    localStorage.setItem("token", "mock-token-1");
    renderAt("/admin");

    expect(await screen.findByText("Admin area")).toBeInTheDocument();
  });
});