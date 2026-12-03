import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/LoginPage.css";

const FRAME_W = 1920;
const FRAME_H = 983;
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
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const frameRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const fit = () => {
      const scale = frameRef.current.clientWidth / FRAME_W;
      stageRef.current.style.transform = `scale(${scale})`;
      frameRef.current.style.height = `${FRAME_H * scale}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    setError("");
    try {
      await signIn("/auth/login", {
        email: form.email.trim(),
        password: form.password,
      });
      navigate("/profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-frame" ref={frameRef}>
        <div className="login-stage" ref={stageRef}>
          <img
            className="login-decor login-decor--mascot"
            src="/images/turtle.png"
            alt="Mascota"
          />
          <img
            className="login-decor login-decor--people"
            src="/images/people.png"
            alt=""
          />
          <img
            className="login-decor login-decor--phone"
            src="/images/selfie_stick.png"
            alt=""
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
                  <p
                    id="login-email-error"
                    className="login-error"
                    role="alert"
                  >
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
                  <p
                    id="login-password-error"
                    className="login-error"
                    role="alert"
                  >
                    {errors.password}
                  </p>
                )}
              </div>

              <button type="submit" className="login-button" disabled={busy}>
                {busy ? "Se conecteaza..." : "Log in"}
              </button>
              {error && (
                <p className="login-error login-error--form" role="alert">
                  {error}
                </p>
              )}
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
        </div>
      </div>
    </main>
  );
}
