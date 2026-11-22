import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import VlogCard from '../components/VlogCard.jsx';

export default function ProfilePage() {
  const { user } = useAuth();
  const [vlogs, setVlogs] = useState([]);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');

  async function loadVlogs() {
    try {
      const { vlogs: allVlogs } = await api('/vlogs');
      setVlogs(allVlogs.filter((vlog) => vlog.creator?._id === user.id));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { loadVlogs(); }, []);

  async function createVlog(event) {
    event.preventDefault();
    setError('');
    try {
      await api('/vlogs', {
        method: 'POST',
        body: JSON.stringify({ title, description, tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean) })
      });
      setTitle('');
      setDescription('');
      setTags('');
      await loadVlogs();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container page-section">
      <p className="eyebrow">Contul tau</p>
      <h1>Salut, {user.name}!</h1>
      <section className="profile-layout">
        <aside className="profile-card">
          <h2>Date personale</h2>
          <p><strong>Nume</strong>{user.name}</p>
          <p><strong>Email</strong>{user.email}</p>
          <p><strong>Telefon</strong>{user.phone || 'Necompletat'}</p>
        </aside>
        <section>
          <h2>Posteaza un vlog</h2>
          <form className="post-form" onSubmit={createVlog}>
            <label>Nume vlog<input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength="120" /></label>
            <label>Descriere<textarea value={description} onChange={(event) => setDescription(event.target.value)} required maxLength="2000" rows="3" /></label>
            <label>Tag-uri (separate prin virgula)<input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="travel, gaming" /></label>
            <button className="button">Post vlog</button>
          </form>
        </section>
      </section>
      {error && <p className="error">{error}</p>}
      <h2>Vlogurile mele</h2>
      <div className="vlog-grid">
        {vlogs.map((vlog) => <VlogCard key={vlog._id} vlog={vlog} />)}
      </div>
      {vlogs.length === 0 && <p>Nu ai postat inca niciun vlog.</p>}
    </main>
  );
}
