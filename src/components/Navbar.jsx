import { useState } from "react";
import { Link, NavLink } from "react-router";

const LINKS = [
  { to: "/", label: "Events" },
  { to: "/my-bookings", label: "My bookings" },
];

function linkClass({ isActive }) {
  return `block rounded-md px-3 py-2 text-sm ${
    isActive ? "text-text" : "text-soft hover:text-text"
  }`;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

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
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass}>
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/login"
            className="ml-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-dark"
          >
            Sign in
          </Link>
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
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/login"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-md bg-accent px-3 py-2 text-center text-sm font-medium text-on-accent"
          >
            Sign in
          </Link>
        </div>
      )}
    </header>
  );
}