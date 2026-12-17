import { Link } from "react-router";
import { formatDate, formatPrice } from "../utils/format";

export default function EventCard({ event }) {
  const soldOut = event.tickets_left === 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-card">
      <div className="flex h-36 items-center justify-center bg-line">
        {event.image_url ? (
          <img src={event.image_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm text-soft">{event.category}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-line px-2 py-0.5 text-xs text-soft">{event.category}</span>
          {soldOut && (
            <span className="rounded-md bg-muted/20 px-2 py-0.5 text-xs text-muted">Sold out</span>
          )}
        </div>
        <h3 className="text-lg font-semibold text-text">{event.title}</h3>
        <p className="text-sm text-muted">
          {formatDate(event.date)} · {event.venue}
        </p>

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-semibold text-soft">{formatPrice(event.price)}</span>
          <Link
            to={`/events/${event.id}`}
            className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-on-accent hover:bg-accent-dark"
            aria-label={`View ${event.title}`}
          >
            View event
          </Link>
        </div>
      </div>
    </article>
  );
}