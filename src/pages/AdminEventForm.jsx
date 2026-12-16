import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { createEvent, getEvent, updateEvent } from "../api/events";

const CATEGORIES = ["Music", "Sports", "Comedy", "Art", "Food", "Tech"];

const EMPTY_FORM = {
  title: "",
  description: "",
  venue: "",
  category: "Music",
  date: "",
  price: "",
  total_tickets: "",
  image_url: "",
};

const INPUT_CLASS =
  "mt-1 w-full rounded-md border border-line bg-page px-3 py-2 text-text focus:border-primary focus:outline-none";

function toForm(event) {
  return {
    title: event.title ?? "",
    description: event.description ?? "",
    venue: event.venue ?? "",
    category: event.category ?? "Music",
    date: (event.date ?? "").slice(0, 16),
    price: String(event.price ?? ""),
    total_tickets: String(event.total_tickets ?? ""),
    image_url: event.image_url ?? "",
  };
}

function validate(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = "Enter a title.";
  if (!form.description.trim()) errors.description = "Enter a description.";
  if (!form.venue.trim()) errors.venue = "Enter a venue.";
  if (!form.date) errors.date = "Pick a date and time.";
  const price = Number(form.price);
  if (form.price === "" || Number.isNaN(price) || price < 0) {
    errors.price = "Price must be 0 or more.";
  }
  const tickets = Number(form.total_tickets);
  if (!Number.isInteger(tickets) || tickets < 1) {
    errors.total_tickets = "Total tickets must be 1 or more.";
  }
  return errors;
}

function toPayload(form) {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    venue: form.venue.trim(),
    category: form.category,
    date: form.date.length === 16 ? `${form.date}:00` : form.date,
    price: Number(form.price).toFixed(2),
    total_tickets: Number(form.total_tickets),
    image_url: form.image_url.trim() || null,
  };
}

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm text-soft">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

export default function AdminEventForm() {
  const { eventId } = useParams();
  const isEdit = Boolean(eventId);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState(isEdit ? "loading" : "ready");
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return undefined;
    let ignore = false;
    getEvent(eventId)
      .then((event) => {
        if (ignore) return;
        setForm(toForm(event));
        setStatus("ready");
      })
      .catch((err) => {
        if (ignore) return;
        setLoadError(err.status === 404 ? "This event doesn't exist." : err.message);
        setStatus("error");
      });
    return () => {
      ignore = true;
    };
  }, [eventId, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const payload = toPayload(form);
      if (isEdit) {
        await updateEvent(eventId, payload);
      } else {
        await createEvent(payload);
      }
      navigate("/admin/events");
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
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
          {loadError}
        </p>
        <Link to="/admin/events" className="mt-4 inline-block text-accent hover:underline">
          Back to manage events
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <Link to="/admin/events" className="text-sm text-soft hover:text-text">
        ← Back to manage events
      </Link>
      <h1 className="mt-4 text-2xl font-bold">{isEdit ? "Edit event" : "Create event"}</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 flex flex-col gap-4 rounded-lg border border-line bg-card p-5"
      >
        <Field id="title" label="Title" error={errors.title}>
          <input id="title" name="title" value={form.title} onChange={handleChange} className={INPUT_CLASS} />
        </Field>

        <Field id="description" label="Description" error={errors.description}>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </Field>

        <Field id="venue" label="Venue" error={errors.venue}>
          <input id="venue" name="venue" value={form.venue} onChange={handleChange} className={INPUT_CLASS} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="category" label="Category">
            <select id="category" name="category" value={form.category} onChange={handleChange} className={INPUT_CLASS}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </Field>

          <Field id="date" label="Date and time" error={errors.date}>
            <input
              id="date"
              name="date"
              type="datetime-local"
              value={form.date}
              onChange={handleChange}
              className={INPUT_CLASS}
            />
          </Field>

          <Field id="price" label="Price (KES)" error={errors.price}>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              className={INPUT_CLASS}
            />
          </Field>

          <Field id="total_tickets" label="Total tickets" error={errors.total_tickets}>
            <input
              id="total_tickets"
              name="total_tickets"
              type="number"
              min="1"
              step="1"
              value={form.total_tickets}
              onChange={handleChange}
              className={INPUT_CLASS}
            />
          </Field>
        </div>

        <Field id="image_url" label="Image URL (optional)">
          <input id="image_url" name="image_url" value={form.image_url} onChange={handleChange} className={INPUT_CLASS} />
        </Field>

        {serverError && (
          <p role="alert" className="text-sm text-accent">
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-md bg-accent py-2.5 font-medium text-on-accent hover:bg-accent-dark disabled:opacity-60"
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create event"}
        </button>
      </form>
    </div>
  );
}