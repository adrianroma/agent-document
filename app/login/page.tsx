"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { LanguageToggle, useLanguage } from "../i18n";

export default function LoginPage() {
  const { t } = useLanguage();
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
      if (!response.ok) {
        setError(response.status === 401 ? t("loginError") : t("loginUnavailable"));
        return;
      }
      window.location.assign("/dashboard");
    } catch {
      setError(t("loginConnectionError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label={t("homeAria")}>
          <span className="brand-mark">D</span>
          <span>document desk</span>
        </Link>
        <div className="topbar-actions">
          <Link className="nav-link" href="/">{t("backWorkspace")}</Link>
          <LanguageToggle />
        </div>
      </header>

      <section className="login-card">
        <div className="login-emblem">D</div>
        <p className="eyebrow">{t("privateWorkspace")}</p>
        <h1>{t("welcomeBack")}</h1>
        <p className="login-copy">{t("loginDescription")}</p>
        <form className="login-form" onSubmit={(event) => void submit(event)}>
          <label>
            <span>{t("emailAddress")}</span>
            <input
              autoComplete="username"
              type="email"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder={t("emailPlaceholder")}
              required
            />
          </label>
          <label>
            <span>{t("password")}</span>
            <input
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t("passwordPlaceholder")}
              required
            />
          </label>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button button-primary login-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? t("signingIn") : t("signIn")} <span aria-hidden="true">→</span>
          </button>
        </form>
        <p className="login-footnote"><span className="lock-icon">⌑</span> {t("secureAccess")}</p>
      </section>
    </main>
  );
}
