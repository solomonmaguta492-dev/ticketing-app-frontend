
import { Link, Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <p role="status" className="mx-auto max-w-3xl px-4 py-10 text-muted">
        Checking your account…
      </p>
    );
  }

  // Not logged in: go to login, then come back here afterwards
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Admins only</h1>
        <p className="mt-2 text-muted">You need an admin account to see this page.</p>
        <Link to="/" className="mt-6 inline-block text-accent hover:underline">
          Back to events
        </Link>
      </div>
    );
  }

  return children;
}