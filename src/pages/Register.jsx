import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

const inputClass =
  "mt-1 w-full rounded-md border border-line bg-page px-3 py-2 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none";

function checkForm({ name, email, password, confirm }) {
  if (!name.trim() || !email.trim() || !password || !confirm) return "Fill in every field.";
  if (password.length < 6) return "Password must be at least 6 characters.";
  if (password !== confirm) return "Passwords don't match.";
  return "";
}

export default function Register() {
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field) {
    return (e) => setForm((current) => ({ ...current, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = checkForm(form);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate("/", { replace: true });
   } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  async function handleGoogleSignup() {
    setError("");
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-lg border border-line bg-card p-6">
        <h1 className="text-2xl font-bold">Create an account</h1>
        <p className="mt-1 text-sm text-muted">Sign up to book tickets for events in Nairobi.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="name" className="text-sm text-soft">
              Full name
            </label>
            <input id="name" autoComplete="name" value={form.name} onChange={update("name")} placeholder="Jane Wanjiku" className={inputClass} />
          </div>
          <div>
            <label htmlFor="email" className="text-sm text-soft">
              Email
            </label>
            <input id="email" type="email" autoComplete="email" value={form.email} onChange={update("email")} placeholder="jane@example.com" className={inputClass} />
          </div>
          <div>
            <label htmlFor="password" className="text-sm text-soft">
              Password
            </label>
            <input id="password" type="password" autoComplete="new-password" value={form.password} onChange={update("password")} className={inputClass} />
          </div>
          <div>
            <label htmlFor="confirm" className="text-sm text-soft">
              Confirm password
            </label>
            <input id="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={update("confirm")} className={inputClass} />
          </div>

          {error && (
            <p role="alert" className="text-sm text-accent">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-accent py-2.5 font-medium text-on-accent hover:bg-accent-dark disabled:opacity-60"
          >
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-muted">
          <div className="h-px flex-1 bg-line" />
          <span>OR</span>
          <div className="h-px flex-1 bg-line" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={submitting}
          className="w-full rounded-md border border-line bg-page py-2.5 text-sm font-medium text-text hover:bg-line/40 disabled:opacity-60"
        >
          Sign up with Google
        </button>

        <p className="mt-4 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className="text-accent hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}