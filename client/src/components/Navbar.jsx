import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const showProfile = user || pathname === "/profile";

  return (
    <header className="navbar">
      <Link to="/" className="navbar__logo">
        <span>Vlog</span>
        <img src="/images/logo.png" alt="IT" />
      </Link>
      <nav className="navbar__links">
        <Link to="/vlogs" className="navbar__search">
          Search
        </Link>
        {showProfile ? (
          <NavLink to="/profile" className="navbar__auth">
            Profil
          </NavLink>
        ) : (
          <NavLink to="/login" className="navbar__auth">
            Login
          </NavLink>
        )}
        {user ? (
          <button onClick={logout}>Logout</button>
        ) : (
          <NavLink to="/register" className="navbar__auth">
            Register
          </NavLink>
        )}
      </nav>
    </header>
  );
}
