import { useEffect, useState } from "react";
import EventCard from "../components/EventCard";
import { getEvents } from "../api/events";

export const CATEGORIES = ["All", "Music", "Tech", "Comedy", "Sports", "Food"];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let ignore = false;
    setStatus("loading");
    getEvents({ category: category === "All" ? "" : category, search })
      .then((data) => {
        if (ignore) return;
        setEvents(data);
        setStatus("ready");
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.message);
        setStatus("error");
      });
    return () => {
      ignore = true;
    };
  }, [category, search]);

  function handleSearch(e) {
    e.preventDefault();
    setSearch(searchInput.trim());
  }

  return (
    <>
      <section className="border-b border-line bg-nav">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <p className="text-sm text-accent">Live in Nairobi</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Find your next event. Book in seconds.</h1>
          <p className="mt-2 text-soft">Concerts, tech meetups, comedy and more.</p>

          <form onSubmit={handleSearch} className="mt-6 flex max-w-lg gap-2" role="search">
            <label htmlFor="search" className="sr-only">
              Search events
            </label>
            <input
              id="search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by event or venue"
              className="flex-1 rounded-md border border-line bg-card px-3 py-2 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-dark"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap gap-2" aria-label="Filter by category">
          {CATEGORIES.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
              className={`rounded-full px-4 py-1.5 text-sm ${
                category === name ? "bg-primary text-text" : "bg-line text-soft hover:text-text"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        {status === "loading" && (
          <p role="status" className="text-muted">
            Loading events…
          </p>
        )}

        {status === "error" && (
          <p role="alert" className="rounded-md border border-accent/40 bg-card p-4 text-soft">
            {error}
          </p>
        )}

        {status === "ready" && events.length === 0 && (
          <p className="text-muted">No events match your search. Try another word or category.</p>
        )}

        {status === "ready" && events.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}