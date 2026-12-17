
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

function linkClass({ isActive }) {
  return `block rounded-md px-3 py-2 text-sm ${
    isActive ? "text-text" : "text-soft hover:text-text"
  }`;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: "/", label: "Events" },
    { to: "/my-bookings", label: "My bookings" },
    ...(isAdmin ? [{ to: "/admin/events/new", label: "Create event" }] : []),
  ];

  function handleLogout() {
    logout();
    setOpen(false);
    navigate("/");
  }

  return (
    <header className="border-b border-line bg-nav">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-text">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-md bg-accent font-bold text-on-accent"
          >
            T
          </span>
          TiketiHub
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass}>
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <span className="ml-2 text-sm text-muted">Hi, {user.name.split(" ")[0]}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md border border-line px-4 py-2 text-sm text-soft hover:text-text"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="ml-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-dark"
            >
              Sign in
            </Link>
          )}
        </div>

        <button
          type="button"
          className="rounded-md border border-line px-3 py-2 text-sm text-soft md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line px-4 pb-4 md:hidden">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 block w-full rounded-md border border-line px-3 py-2 text-sm text-soft"
            >
              Log out
            </button>
          ) : (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="mt-2 block rounded-md bg-accent px-3 py-2 text-center text-sm font-medium text-on-accent"
            >
              Sign in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}