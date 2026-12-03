import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiUser, FiPhone, FiMail, FiLock } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/RegisterPage.css";

const FRAME_W = 1920;
const FRAME_H = 983;

export default function RegisterPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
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

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = form.get("password");
    if (password !== form.get("confirmPassword")) {
      setError("Parolele nu coincid.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await signIn("/auth/register", {
        name: form.get("name"),
        phone: form.get("phone"),
        email: form.get("email"),
        password,
        confirmPassword: form.get("confirmPassword"),
      });
      navigate("/profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="register">
      <div className="register-frame" ref={frameRef}>
        <div className="register-stage" ref={stageRef}>
          <img
            className="register-turtle"
            src="/images/turtle.png"
            alt="Mascota"
          />
          <img className="register-people" src="/images/people.png" alt="" />
          <img
            className="register-phone"
            src="/images/selfie_stick.png"
            alt=""
          />

          <form className="register-card" onSubmit={handleSubmit}>
            <h1>Pregatit sa devii influencer IT?</h1>

            <div className="register-fields">
              <label className="register-field">
                <FiUser />
                <input
                  name="name"
                  placeholder="Full name"
                  autoComplete="name"
                  required
                />
              </label>
              <label className="register-field">
                <FiPhone />
                <input
                  name="phone"
                  type="tel"
                  placeholder="Telephone"
                  autoComplete="tel"
                  required
                />
              </label>
              <label className="register-field">
                <FiMail />
                <input
                  name="email"
                  type="email"
                  placeholder="E-mail"
                  autoComplete="email"
                  required
                />
              </label>
              <label className="register-field">
                <FiLock />
                <input
                  name="password"
                  type="password"
                  placeholder="Password"
                  minLength="8"
                  autoComplete="new-password"
                  required
                />
              </label>
              <label className="register-field">
                <FiLock />
                <input
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm Password"
                  minLength="8"
                  autoComplete="new-password"
                  required
                />
              </label>
            </div>

            {error && <p className="register-error">{error}</p>}

            <button className="register-submit" disabled={busy}>
              {busy ? "Se creeaza..." : "Sign up"}
            </button>

            <p className="register-login">
              Ai deja cont? <Link to="/login">Autentifica-te</Link>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
