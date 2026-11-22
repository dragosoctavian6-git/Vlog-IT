import { useState } from "react";
import { Link } from "react-router-dom";
import "./LoginPage.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function MailIcon() {
  return (
    <svg
      className="login-icon"
      viewBox="0 0 44 30"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="42"
        height="28"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M1 1 L22 18 L43 1" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M1 29 L16 14 M43 29 L28 14"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      className="login-icon login-icon--lock"
      viewBox="0 0 36 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 22 V15 a12 12 0 0 1 24 0 V22"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="1"
        y="22"
        width="34"
        height="25"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="18" cy="33" r="3.2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M18 36.2 V41" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = "Introdu adresa de e-mail.";
    else if (!EMAIL_REGEX.test(form.email.trim()))
      next.email = "Adresa de e-mail nu este validă.";
    if (!form.password) next.password = "Introdu parola.";
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    console.log("Login (doar frontend):", { email: form.email.trim() });
  };

  const hideOnError = (e) => {
    e.currentTarget.style.display = "none";
  };

  return (
    <main className="login-page">
      <img
        className="login-decor login-decor--mascot"
        src="/images/turtle-mascot.png"
        alt=""
        onError={hideOnError}
      />
      <img
        className="login-decor login-decor--sketch"
        src="/images/turtle-sketch.png"
        alt=""
        onError={hideOnError}
      />
      <img
        className="login-decor login-decor--phone"
        src="/images/selfie-stick.png"
        alt=""
        onError={hideOnError}
      />

      <section className="login-card" aria-labelledby="login-title">
        <h1 id="login-title" className="login-title">
          Bine ai revenit
          <br />
          influencer IT!
        </h1>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-field">
            <label className="login-field__row" htmlFor="login-email">
              <MailIcon />
              <input
                id="login-email"
                name="email"
                type="email"
                placeholder="E-mail"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "login-email-error" : undefined
                }
              />
            </label>
            {errors.email && (
              <p id="login-email-error" className="login-error" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="login-field">
            <label className="login-field__row" htmlFor="login-password">
              <LockIcon />
              <input
                id="login-password"
                name="password"
                type="password"
                placeholder="Password"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
              />
            </label>
            {errors.password && (
              <p id="login-password-error" className="login-error" role="alert">
                {errors.password}
              </p>
            )}
          </div>

          <button type="submit" className="login-button">
            Log in
          </button>
        </form>

        <Link to="/forgot-password" className="login-forgot">
          Forgot password
        </Link>

        <p className="login-signup">
          No account? Press here to{" "}
          <Link to="/register" className="login-signup__link">
            sign up
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
