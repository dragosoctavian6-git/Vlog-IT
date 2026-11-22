import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();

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
        {user ? (
          <>
            <Link to="/profile">Profil</Link>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="navbar__login">
              Login
            </Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
