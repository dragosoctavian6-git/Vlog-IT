import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/LoginPage.css";
import "../styles/ForgotPasswordPage.css";

const FRAME_W = 1920;
const FRAME_H = 983;
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function PhoneIcon() {
  return (
    <svg
      className="login-icon login-icon--phone"
      viewBox="0 0 30 48"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="28"
        height="46"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M10 6 H20" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="15" cy="41" r="2.2" stroke="currentColor" strokeWidth="1.6" />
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

async function post(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "A apărut o eroare.");
  return data;
}

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [passwords, setPasswords] = useState({ password: "", confirm: "" });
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

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();
    const cleaned = phone.replace(/[\s.-]/g, "");
    if (!/^\+?\d{9,15}$/.test(cleaned)) {
      setErrors({ phone: "Numărul de telefon nu este valid." });
      return;
    }
    setErrors({});
    setError("");
    setBusy(true);
    try {
      const data = await post("/auth/forgot-password/verify", {
        phone: cleaned,
      });
      setResetToken(data.resetToken);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (passwords.password.length < 6)
      next.password = "Parola trebuie să aibă minim 6 caractere.";
    if (passwords.confirm !== passwords.password)
      next.confirm = "Parolele nu coincid.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    setError("");
    try {
      await post("/auth/forgot-password/reset", {
        resetToken,
        password: passwords.password,
        confirmPassword: passwords.confirm,
      });
      setStep(3);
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

          <section className="login-card" aria-labelledby="forgot-title">
            {step === 1 && (
              <>
                <h1 id="forgot-title" className="login-title">
                  Ți-ai uitat parola?
                </h1>
                <p className="forgot-text">
                  Introdu numărul de telefon asociat contului tău.
                </p>

                <form
                  className="login-form"
                  onSubmit={handlePhoneSubmit}
                  noValidate
                >
                  <div className="login-field">
                    <label className="login-field__row" htmlFor="forgot-phone">
                      <PhoneIcon />
                      <input
                        id="forgot-phone"
                        name="phone"
                        type="tel"
                        placeholder="Număr de telefon"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors({});
                        }}
                        aria-invalid={Boolean(errors.phone)}
                      />
                    </label>
                    {errors.phone && (
                      <p className="login-error" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="login-button"
                    disabled={busy}
                  >
                    {busy ? "Se verifică..." : "Continuă"}
                  </button>
                  {error && (
                    <p className="login-error login-error--form" role="alert">
                      {error}
                    </p>
                  )}
                </form>

                <Link to="/login" className="login-forgot">
                  Înapoi la login
                </Link>
              </>
            )}

            {step === 2 && (
              <>
                <h1 id="forgot-title" className="login-title">
                  Alege o parolă
                  <br />
                  nouă
                </h1>

                <form
                  className="login-form"
                  onSubmit={handleResetSubmit}
                  noValidate
                >
                  <div className="login-field">
                    <label className="login-field__row" htmlFor="new-password">
                      <LockIcon />
                      <input
                        id="new-password"
                        name="password"
                        type="password"
                        placeholder="Parolă nouă"
                        autoComplete="new-password"
                        value={passwords.password}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.password)}
                      />
                    </label>
                    {errors.password && (
                      <p className="login-error" role="alert">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  <div className="login-field">
                    <label
                      className="login-field__row"
                      htmlFor="confirm-password"
                    >
                      <LockIcon />
                      <input
                        id="confirm-password"
                        name="confirm"
                        type="password"
                        placeholder="Confirmă parola"
                        autoComplete="new-password"
                        value={passwords.confirm}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.confirm)}
                      />
                    </label>
                    {errors.confirm && (
                      <p className="login-error" role="alert">
                        {errors.confirm}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="login-button"
                    disabled={busy}
                  >
                    {busy ? "Se salvează..." : "Salvează"}
                  </button>
                  {error && (
                    <p className="login-error login-error--form" role="alert">
                      {error}
                    </p>
                  )}
                </form>
              </>
            )}

            {step === 3 && (
              <>
                <h1 id="forgot-title" className="login-title">
                  Parola a fost
                  <br />
                  schimbată!
                </h1>
                <p className="forgot-text">
                  Te poți autentifica acum cu noua parolă.
                </p>
                <button
                  type="button"
                  className="login-button"
                  onClick={() => navigate("/login")}
                >
                  Log in
                </button>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
