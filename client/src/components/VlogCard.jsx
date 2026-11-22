import { useState } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function VlogCard({ vlog }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(Boolean(user && vlog.likes?.includes(user.id)));
  const [likes, setLikes] = useState(vlog.likes?.length || 0);
  const [error, setError] = useState('');

  async function toggleLike() {
    if (!user) {
      setError('Autentifica-te pentru a vota.');
      return;
    }
    try {
      const result = await api(`/vlogs/${vlog._id}/like`, { method: 'POST' });
      setLiked(result.liked);
      setLikes(result.likes);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <article className="vlog-card">
      {vlog.imageUrl && <img src={vlog.imageUrl} alt="" className="vlog-image" />}
      <div className="vlog-content">
        <p className="eyebrow">{vlog.tags?.map((tag) => `#${tag}`).join(' ')}</p>
        <h3>{vlog.title}</h3>
        <p>{vlog.description}</p>
        <div className="card-bottom">
          <span>de {vlog.creator?.name || 'Utilizator'}</span>
          <button className={liked ? 'like-button liked' : 'like-button'} onClick={toggleLike} aria-pressed={liked}>
            {liked ? '♥' : '♡'} {likes}
          </button>
        </div>
        {error && <small className="error">{error}</small>}
      </div>
    </article>
  );
}
