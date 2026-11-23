import { useEffect, useRef } from "react";
import { FaInstagram, FaFacebook, FaYoutube, FaTwitch } from "react-icons/fa";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/HomePage.css";

const FRAME_W = 1920;
const FRAME_H = 2160;
const NAVBAR_H = 97;

export default function HomePage() {
  const { user } = useAuth();
  const frameRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const fit = () => {
      const scale = frameRef.current.clientWidth / FRAME_W;
      stageRef.current.style.transform = `scale(${scale}) translateY(-${NAVBAR_H}px)`;
      frameRef.current.style.height = `${(FRAME_H - NAVBAR_H) * scale}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <main className="home">
      <div className="home-frame" ref={frameRef}>
        <div className="home-stage" ref={stageRef}>
          <section className="home-top">
            <img
              className="home-top__corners"
              src="/images/corners.png"
              alt=""
            />
            <img className="home-top__people" src="/images/people.png" alt="" />
            <img
              className="home-top__turtle"
              src="/images/turtle.png"
              alt="Mascota"
            />
            <img
              className="home-top__logo"
              src="/images/logo_mare.svg"
              alt="IT"
            />
            <span className="home-top__vlogs">VLOGS</span>
            <img
              className="home-top__phone"
              src="/images/selfie_stick.png"
              alt=""
            />
          </section>

          <section className="home-banner">
            {user ? (
              <h1 className="home-banner__single">
                Ai intrat în cont! Hatz cu vlog
              </h1>
            ) : (
              <h1>
                Bine ai venit la platforma de vloguri a
                <br />
                departamentului de IT!
              </h1>
            )}
          </section>

          <section className="home-bottom">
            <img
              className="home-bottom__phone"
              src="/images/selfie_stick.png"
              alt=""
            />
            <img
              className="home-bottom__turtle"
              src="/images/turtle.png"
              alt="Mascota"
            />
            <img
              className="home-bottom__people"
              src="/images/people.png"
              alt=""
            />

            <div className="home-social">
              <a href="https://instagram.com" aria-label="Instagram">
                <FaInstagram />
              </a>
              <a href="https://facebook.com" aria-label="Facebook">
                <FaFacebook />
              </a>
              <a href="https://youtube.com" aria-label="YouTube">
                <FaYoutube />
              </a>
              <a href="https://twitch.tv" aria-label="Twitch">
                <FaTwitch />
              </a>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
