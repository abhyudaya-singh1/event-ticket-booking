import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import Field, { TextInput } from "../components/Field";
import Notice from "../components/Notice";
import { useAuth } from "../auth/AuthContext";
import { api } from "../lib/api";

export default function RegisterPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (field) => (event) =>
    setForm({ ...form, [field]: event.target.value });

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault();
    setBusy(true);
    setError("");
    try {
      signIn(await api.register(form));
      navigate("/");
    } catch (registerError) {
      setError(registerError.message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100dvh-3.5rem)] max-w-5xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-14">
      <div>
      <div className="motion-rise">
        <p className="text-2xs font-semibold uppercase text-accent">Ticketbox</p>
        <h1 className="mt-2 text-2xl font-semibold text-ink">Create your account</h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          It takes a moment, and you can book straight away.
        </p>
      </div>

      <form
        className="surface-card motion-rise mt-7 space-y-4 p-6"
        style={{ "--stagger": 1 }}
        onSubmit={handleSubmit}
      >
        <Field label="Full name">
          <TextInput
            type="text"
            required
            autoComplete="name"
            value={form.full_name}
            onChange={update("full_name")}
          />
        </Field>

        <Field label="Email">
          <TextInput
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={update("email")}
          />
        </Field>

        <Field label="Password" hint="At least 8 characters.">
          <TextInput
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={form.password}
            onChange={update("password")}
          />
        </Field>

        <Notice>{error}</Notice>

        <Button type="submit" size="lg" className="w-full" loading={busy}>
          {busy ? "Creating account" : "Create account"}
        </Button>
      </form>

      <p className="mt-5 text-sm text-ink-muted">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-accent underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
      </div>

      <div className="hidden overflow-hidden rounded-panel shadow-raised lg:block">
        <img
          src="/images/indie.jpg"
          alt=""
          width="1200"
          height="800"
          className="aspect-[4/3] w-full object-cover"
        />
      </div>
    </main>
  );
}
