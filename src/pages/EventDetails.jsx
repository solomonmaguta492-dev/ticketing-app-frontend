import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getEvent } from "../api/events";
import { formatDate, formatPrice, formatTime } from "../utils/format";

const MAX_PER_BOOKING = 10;

export default function EventDetails() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let ignore = false;
    setStatus("loading");
    getEvent(eventId)
      .then((data) => {
        if (ignore) return;
        setEvent(data);
        setQuantity(1);
        setStatus("ready");
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.status === 404 ? "This event doesn't exist." : err.message);
        setStatus("error");
      });
    return () => {
      ignore = true;
    };
  }, [eventId]);

  if (status === "loading") {
    return (
      <p role="status" className="mx-auto max-w-3xl px-4 py-10 text-muted">
        Loading event…
      </p>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p role="alert" className="text-soft">
          {error}
        </p>
        <Link to="/" className="mt-4 inline-block text-accent hover:underline">
          Back to events
        </Link>
      </div>
    );
  }

  const soldOut = event.tickets_left === 0;
  const maxQuantity = Math.min(MAX_PER_BOOKING, event.tickets_left);
  const total = Number(event.price) * quantity;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/" className="text-sm text-soft hover:text-text">
        ← Back to events
      </Link>

      <div className="mt-4 flex h-48 items-center justify-center rounded-lg bg-line sm:h-64">
        {event.image_url ? (
          <img src={event.image_url} alt="" className="h-full w-full rounded-lg object-cover" />
        ) : (
          <span className="text-soft">{event.category}</span>
        )}
      </div>

      <span className="mt-6 inline-block rounded-md bg-line px-2 py-0.5 text-xs text-soft">
        {event.category}
      </span>
      <h1 className="mt-2 text-3xl font-bold">{event.title}</h1>

      <ul className="mt-4 space-y-1 text-sm text-soft">
        <li>
          {formatDate(event.date)} · {formatTime(event.date)}
        </li>
        <li>{event.venue}</li>
        <li>{soldOut ? "Sold out" : `${event.tickets_left} tickets left`}</li>
      </ul>

      <p className="mt-4 leading-relaxed text-muted">{event.description}</p>

      <div className="mt-6 rounded-lg border border-line bg-card p-4">
        {soldOut ? (
          <p className="text-muted">This event is sold out.</p>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-soft">{formatPrice(event.price)}</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Fewer tickets"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-8 w-8 rounded-md border border-line text-text"
                >
                  −
                </button>
                <span aria-live="polite" data-testid="quantity">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="More tickets"
                  onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                  className="h-8 w-8 rounded-md border border-line text-text"
                >
                  +
                </button>
              </div>
            </div>
            <Link
              to={`/events/${event.id}/book?quantity=${quantity}`}
              className="mt-4 block rounded-md bg-accent py-2.5 text-center font-medium text-on-accent hover:bg-accent-dark"
            >
              Book {quantity} {quantity === 1 ? "ticket" : "tickets"} · {formatPrice(total)}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}