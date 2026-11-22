import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = form.get('password');
    if (password !== form.get('confirmPassword')) {
      setError('Parolele nu coincid.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await signIn('/auth/register', {
        name: form.get('name'),
        phone: form.get('phone'),
        email: form.get('email'),
        password
      });
      navigate('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="form-page">
      <form className="form-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Creeaza-ti contul</p>
        <h1>Register</h1>
        <label>Nume<input name="name" autoComplete="name" required /></label>
        <label>Telefon<input name="phone" type="tel" autoComplete="tel" /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Parola<input name="password" type="password" minLength="8" autoComplete="new-password" required /></label>
        <label>Confirma parola<input name="confirmPassword" type="password" minLength="8" autoComplete="new-password" required /></label>
        {error && <p className="error">{error}</p>}
        <button className="button" disabled={busy}>{busy ? 'Se creeaza contul...' : 'Register'}</button>
        <p>Ai deja cont? <Link to="/login">Autentifica-te</Link></p>
      </form>
    </main>
  );
}
