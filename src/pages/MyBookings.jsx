import { useEffect, useState } from "react";
import { Link } from "react-router";
import { cancelBooking, getMyBookings } from "../api/bookings";
import { formatDate, formatPrice } from "../utils/format";

// Works whether the backend sends event_title or a nested event object
function eventInfo(booking) {
  return {
    title: booking.event_title ?? booking.event?.title ?? `Event #${booking.event_id}`,
    venue: booking.event_venue ?? booking.event?.venue ?? "",
    date: booking.event_date ?? booking.event?.date ?? null,
  };
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let ignore = false;
    getMyBookings()
      .then((data) => {
        if (ignore) return;
        setBookings(data);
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

  async function handleCancel(bookingId) {
    setActionError("");
    setCancellingId(bookingId);
    try {
      const updated = await cancelBooking(bookingId);
      setBookings((list) => list.map((b) => (b.id === bookingId ? { ...b, ...updated } : b)));
      setConfirmingId(null);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">My bookings</h1>

      {status === "loading" && (
        <p role="status" className="mt-6 text-muted">
          Loading your bookings…
        </p>
      )}

      {status === "error" && (
        <p role="alert" className="mt-6 text-soft">
          {error}
        </p>
      )}

      {status === "ready" && bookings.length === 0 && (
        <div className="mt-6 rounded-lg border border-line bg-card p-6 text-center">
          <p className="text-muted">You haven't booked any events yet.</p>
          <Link to="/" className="mt-4 inline-block text-accent hover:underline">
            Find an event
          </Link>
        </div>
      )}

      {actionError && (
        <p role="alert" className="mt-6 text-sm text-accent">
          {actionError}
        </p>
      )}

      {status === "ready" && bookings.length > 0 && (
        <div className="mt-6 space-y-4">
          {bookings.map((booking) => {
            const info = eventInfo(booking);
            const cancelled = booking.status === "cancelled";
            const titleId = `booking-${booking.id}-title`;

            return (
              <article
                key={booking.id}
                aria-labelledby={titleId}
                className="rounded-lg border border-line bg-card p-4 sm:flex sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h2 id={titleId} className="font-semibold">
                      {info.title}
                    </h2>
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs ${
                        cancelled ? "bg-muted/20 text-muted" : "bg-line text-soft"
                      }`}
                    >
                      {cancelled ? "Cancelled" : "Confirmed"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {info.date ? formatDate(info.date) : ""}
                    {info.date && info.venue ? " · " : ""}
                    {info.venue}
                  </p>
                  <p className="mt-1 text-sm text-soft">
                    {booking.quantity} {booking.quantity === 1 ? "ticket" : "tickets"} ·{" "}
                    {formatPrice(booking.total_price)}
                  </p>
                </div>

                {!cancelled && (
                  <div className="mt-3 flex gap-2 sm:mt-0">
                    {confirmingId === booking.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCancel(booking.id)}
                          disabled={cancellingId === booking.id}
                          className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-on-accent disabled:opacity-60"
                        >
                          {cancellingId === booking.id ? "Cancelling…" : "Yes, cancel"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingId(null)}
                          className="rounded-md border border-line px-3 py-1.5 text-sm text-soft"
                        >
                          Keep booking
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Cancel booking for ${info.title}`}
                        onClick={() => setConfirmingId(booking.id)}
                        className="rounded-md border border-line px-3 py-1.5 text-sm text-soft hover:text-text"
                      >
                        Cancel booking
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}