import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted">The page you're looking for doesn't exist.</p>
      <Link to="/" className="mt-6 inline-block text-accent hover:underline">
        Back to events
      </Link>
    </div>
  );
}