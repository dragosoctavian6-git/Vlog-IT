import { FaFacebook, FaInstagram, FaTwitch, FaYoutube } from "react-icons/fa";
import "../styles/Footer.css";

export default function Footer({ overlay = false }) {
  return (
    <footer
      className={`site-footer${overlay ? " site-footer--overlay" : ""}`}
    >
      <nav className="site-footer__social" aria-label="Rețele sociale">
        <a
          href="https://www.instagram.com/lsacbucuresti/"
          aria-label="Instagram"
        >
          <FaInstagram />
        </a>
        <a href="https://www.facebook.com/LsacBucuresti/" aria-label="Facebook">
          <FaFacebook />
        </a>
        <a
          href="https://www.youtube.com/user/LSACBucuresti"
          aria-label="YouTube"
        >
          <FaYoutube />
        </a>
        <a href="https://www.twitch.tv/lsac_bucuresti" aria-label="Twitch">
          <FaTwitch />
        </a>
      </nav>
    </footer>
  );
}
