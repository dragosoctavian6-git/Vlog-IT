import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      setMenuOpen(false);
      navigate("/");
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  function handleMenuClick(event) {
    if (event.target.closest("a")) {
      setMenuOpen(false);
    }
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar__logo" onClick={() => setMenuOpen(false)}>
        <span>Vlog</span>
        <img src="/images/logo.png" alt="IT" />
      </Link>
      <button
        type="button"
        className="navbar__burger"
        aria-label="Meniu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>
      <nav
        className={`navbar__links ${menuOpen ? "navbar__links--open" : ""}`}
        onClick={handleMenuClick}
      >
        {logoutError && <span role="alert">{logoutError}</span>}
        <Link to="/vlogs" className="navbar__search">
          Search
        </Link>
        {user ? (
          <NavLink to="/profile" className="navbar__auth navbar__auth--circled">
            Profil
          </NavLink>
        ) : (
          <NavLink to="/login" className="navbar__auth">
            Login
          </NavLink>
        )}
        {user ? (
          <button onClick={handleLogout}>Logout</button>
        ) : (
          <NavLink to="/register" className="navbar__auth">
            Register
          </NavLink>
        )}
      </nav>
    </header>
  );
}
