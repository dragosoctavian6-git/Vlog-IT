import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('vlog-it-token')) {
      setLoading(false);
      return;
    }
    api('/auth/me')
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => {
        localStorage.removeItem('vlog-it-token');
      })
      .finally(() => setLoading(false));
  }, []);

  async function signIn(path, credentials) {
    const result = await api(path, {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    localStorage.setItem('vlog-it-token', result.token);
    setUser(result.user);
  }

  function signOut() {
    localStorage.removeItem('vlog-it-token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
