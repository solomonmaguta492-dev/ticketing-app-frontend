import { Link } from "react-router";

export default function ComingSoon({ title, owner }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">This page is being built by {owner}.</p>
      <Link to="/" className="mt-6 inline-block text-accent hover:underline">
        Back to events
      </Link>
    </div>
  );
}