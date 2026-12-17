import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { getEvent } from "../api/events";
import { createBooking } from "../api/bookings";
import { formatDate, formatPrice, formatTime } from "../utils/format";

const MAX_PER_BOOKING = 10;

function startingQuantity(value, maxQuantity) {
  const number = Number.parseInt(value, 10);
  if (Number.isNaN(number)) return 1;
  return Math.min(Math.max(1, number), Math.max(1, maxQuantity));
}

export default function BookEvent() {
  const { eventId } = useParams();
  const [searchParams] = useSearchParams();
  const [event, setEvent] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    let ignore = false;
    setStatus("loading");
    getEvent(eventId)
      .then((data) => {
        if (ignore) return;
        const maxQuantity = Math.min(MAX_PER_BOOKING, data.tickets_left);
        setEvent(data);
        setQuantity(startingQuantity(searchParams.get("quantity"), maxQuantity));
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
  }, [eventId, searchParams]);

  async function handleConfirm() {
    setBookingError("");
    setSubmitting(true);
    try {
      const created = await createBooking(event.id, quantity);
      setBooking(created);
    } catch (err) {
      setBookingError(err.message);
      setSubmitting(false);
    }
  }

  if (status === "loading") {
    return (
      <p role="status" className="mx-auto max-w-xl px-4 py-10 text-muted">
        Loading event…
      </p>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <p role="alert" className="text-soft">
          {error}
        </p>
        <Link to="/" className="mt-4 inline-block text-accent hover:underline">
          Back to events
        </Link>
      </div>
    );
  }

  if (booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">Booking confirmed</h1>
        <p className="mt-2 text-soft">
          {booking.quantity} {booking.quantity === 1 ? "ticket" : "tickets"} for {event.title} ·{" "}
          {formatPrice(booking.total_price)}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/my-bookings"
            className="rounded-md bg-accent px-4 py-2.5 font-medium text-on-accent hover:bg-accent-dark"
          >
            View my bookings
          </Link>
          <Link to="/" className="rounded-md border border-line px-4 py-2.5 text-soft hover:text-text">
            Back to events
          </Link>
        </div>
      </div>
    );
  }

  const soldOut = event.tickets_left === 0;
  const maxQuantity = Math.min(MAX_PER_BOOKING, event.tickets_left);
  const total = Number(event.price) * quantity;

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <Link to={`/events/${event.id}`} className="text-sm text-soft hover:text-text">
        ← Back to event
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Book tickets</h1>

      <div className="mt-6 rounded-lg border border-line bg-card p-5">
        <h2 className="text-lg font-semibold">{event.title}</h2>
        <p className="mt-1 text-sm text-soft">
          {formatDate(event.date)} · {formatTime(event.date)}
        </p>
        <p className="text-sm text-soft">{event.venue}</p>

        {soldOut ? (
          <p className="mt-4 text-muted">Sorry, this event is sold out.</p>
        ) : (
          <>
            <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
              <span className="text-sm text-muted">{formatPrice(event.price)} per ticket</span>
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

            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <span className="text-soft">Total</span>
              <span data-testid="total" className="text-lg font-semibold text-accent">
                {formatPrice(total)}
              </span>
            </div>

            {bookingError && (
              <p role="alert" className="mt-4 text-sm text-accent">
                {bookingError}
              </p>
            )}

            <button
              type="button"
              onClick={handleConfirm}
              disabled={submitting}
              className="mt-5 w-full rounded-md bg-accent py-2.5 font-medium text-on-accent hover:bg-accent-dark disabled:opacity-60"
            >
              {submitting ? "Booking…" : "Confirm booking"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}