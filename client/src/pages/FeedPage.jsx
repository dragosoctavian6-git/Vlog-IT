import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import VlogCard from '../components/VlogCard.jsx';

export default function FeedPage() {
  const [vlogs, setVlogs] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/tags').then(({ tags: availableTags }) => setTags(availableTags)).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    const query = selectedTags.length ? `?tags=${encodeURIComponent(selectedTags.join(','))}` : '';
    api(`/vlogs${query}`)
      .then(({ vlogs: items }) => { setVlogs(items); setError(''); })
      .catch((err) => setError(err.message));
  }, [selectedTags]);

  function toggleTag(tag) {
    setSelectedTags((current) => current.includes(tag)
      ? current.filter((item) => item !== tag)
      : [...current, tag]);
  }

  return (
    <main className="container page-section">
      <div className="section-heading">
        <div><p className="eyebrow">Community feed</p><h1>IT Vlogs</h1></div>
      </div>
      <section className="leaderboard">
        <div><p className="eyebrow">Most loved</p><h2>The Best Vlogs</h2></div>
        <Leaderboard />
      </section>
      <section className="filters" aria-label="Filtreaza dupa tag">
        <input aria-label="Cauta tag-uri" placeholder="Cauta tag-uri..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <div className="tag-list">
          {tags.filter((tag) => tag.includes(search.toLowerCase())).map((tag) => (
            <button key={tag} className={selectedTags.includes(tag) ? 'tag selected' : 'tag'} onClick={() => toggleTag(tag)}>
              #{tag}
            </button>
          ))}
          {selectedTags.length > 0 && <button className="tag clear-tag" onClick={() => setSelectedTags([])}>Sterge filtrele</button>}
        </div>
      </section>
      {error && <p className="error">{error}</p>}
      <div className="vlog-grid">
        {vlogs.map((vlog) => <VlogCard key={vlog._id} vlog={vlog} />)}
      </div>
      {!error && vlogs.length === 0 && <p>Inca nu exista vloguri. Revino curand!</p>}
    </main>
  );
}

function Leaderboard() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api('/vlogs/leaderboard').then(({ vlogs }) => setItems(vlogs)).catch(() => setItems([]));
  }, []);

  return (
    <ol className="leaderboard-list">
      {items.map((vlog) => <li key={vlog._id}><strong>{vlog.title}</strong><span>♥ {vlog.likes.length}</span></li>)}
      {items.length === 0 && <li>Topul se va afisa dupa primele voturi.</li>}
    </ol>
  );
}
