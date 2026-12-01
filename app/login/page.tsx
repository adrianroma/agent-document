"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result: { error?: string } = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Unable to sign in. Please try again.");
        return;
      }
      window.location.assign("/dashboard");
    } catch {
      setError("Unable to reach the sign-in service. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark">D</span>
          <span>document desk</span>
        </Link>
        <Link className="nav-link" href="/">← Back to workspace</Link>
      </header>

      <section className="login-card">
        <div className="login-emblem">D</div>
        <p className="eyebrow">YOUR PRIVATE WORKSPACE</p>
        <h1>Welcome back.</h1>
        <p className="login-copy">Sign in to open your document dashboard.</p>
        <form className="login-form" onSubmit={(event) => void submit(event)}>
          <label>
            <span>Email address</span>
            <input
              autoComplete="username"
              type="email"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="you@company.com"
              required
            />
          </label>
          <label>
            <span>Password</span>
            <input
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
            />
          </label>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button button-primary login-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"} <span aria-hidden="true">→</span>
          </button>
        </form>
        <p className="login-footnote"><span className="lock-icon">⌑</span> Secure, private access to your workspace</p>
      </section>
    </main>
  );
}
