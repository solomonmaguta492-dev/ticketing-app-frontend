import { useEffect, useState } from "react";
import { Link } from "react-router";
import { deleteEvent, getEvents } from "../api/events";
import { formatDate, formatPrice } from "../utils/format";

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    let ignore = false;
    getEvents()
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
  }, []);

  async function handleDelete(eventId) {
    setDeleteError("");
    try {
      await deleteEvent(eventId);
      setEvents((list) => list.filter((event) => event.id !== eventId));
    } catch (err) {
      setDeleteError(err.message);
    }
    setConfirmId(null);
  }

  if (status === "loading") {
    return (
      <p role="status" className="mx-auto max-w-4xl px-4 py-10 text-muted">
        Loading events…
      </p>
    );
  }

  if (status === "error") {
    return (
      <p role="alert" className="mx-auto max-w-4xl px-4 py-10 text-soft">
        {error}
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">Manage events</h1>
        <Link
          to="/admin/events/new"
          className="rounded-md bg-accent px-4 py-2.5 text-center font-medium text-on-accent hover:bg-accent-dark"
        >
          Create event
        </Link>
      </div>

      {deleteError && (
        <p role="alert" className="mt-4 text-sm text-accent">
          {deleteError}
        </p>
      )}

      {events.length === 0 ? (
        <p className="mt-6 text-muted">No events yet. Create the first one.</p>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {events.map((event) => (
            <li key={event.id}>
              <article
                aria-labelledby={`admin-event-${event.id}`}
                className="flex flex-col gap-3 rounded-lg border border-line bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h2 id={`admin-event-${event.id}`} className="font-semibold">
                    {event.title}
                  </h2>
                  <p className="text-sm text-soft">
                    {formatDate(event.date)} · {event.venue} · {formatPrice(event.price)}
                  </p>
                  <p className="text-sm text-muted">
                    {event.tickets_left} of {event.total_tickets} tickets left
                  </p>
                </div>

                {confirmId === event.id ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDelete(event.id)}
                      className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-on-accent"
                    >
                      Yes, delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmId(null)}
                      className="rounded-md border border-line px-3 py-2 text-sm text-soft"
                    >
                      Keep event
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      to={`/admin/events/${event.id}/edit`}
                      aria-label={`Edit ${event.title}`}
                      className="rounded-md border border-line px-3 py-2 text-sm text-soft hover:text-text"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      aria-label={`Delete ${event.title}`}
                      onClick={() => setConfirmId(event.id)}
                      className="rounded-md border border-line px-3 py-2 text-sm text-soft hover:text-text"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}