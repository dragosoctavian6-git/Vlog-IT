import { useEffect, useRef, useState } from "react";
import { api, fileUrl } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/VlogModal.css";

export default function VlogModal({ vlog, onClose, onViewsChange }) {
  const { user } = useAuth();
  const viewRecorded = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [views, setViews] = useState(vlog.views ?? 0);
  const [liked, setLiked] = useState(
    Boolean(user && vlog.likes?.includes(user.id)),
  );
  const [likes, setLikes] = useState(vlog.likes?.length || 0);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loadingComments, setLoadingComments] = useState(true);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    api(`/vlogs/${vlog._id}/comments`)
      .then(({ comments: items }) => setComments(items))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingComments(false));
  }, [vlog._id]);

  async function recordView() {
    if (!user || viewRecorded.current) return;
    viewRecorded.current = true;
    try {
      const result = await api(`/vlogs/${vlog._id}/view`, { method: "POST" });
      setViews(result.views);
      onViewsChange?.(vlog._id, result.views);
    } catch (err) {
      viewRecorded.current = false;
      setError(err.message);
    }
  }

  async function toggleLike() {
    if (!user) {
      setError("Autentifica-te pentru a vota.");
      return;
    }
    try {
      const result = await api(`/vlogs/${vlog._id}/like`, { method: "POST" });
      setLiked(result.liked);
      setLikes(result.likes);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    if (!user) {
      setError("Autentifica-te pentru a comenta.");
      return;
    }
    try {
      const { comment } = await api(`/vlogs/${vlog._id}/comments`, {
        method: "POST",
        body: JSON.stringify({ text: value }),
      });
      setComments((current) => [comment, ...current]);
      setText("");
      setShowComments(true);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  const commentCount = comments.length || vlog.commentsCount || 0;
  const videoSrc = vlog.videoUrl ? fileUrl(vlog.videoUrl) : "";
  const imageSrc = vlog.imageUrl ? fileUrl(vlog.imageUrl) : "";

  return (
    <div
      className="vlog-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="vlog-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vlog-modal-title"
      >
        <button
          type="button"
          className="vlog-modal-close"
          onClick={onClose}
          aria-label="Inchide"
        >
          <svg
            viewBox="0 0 40 40"
            width="100%"
            height="100%"
            aria-hidden="true"
          >
            <path
              d="M4 4l32 32M36 4L4 36"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </button>

        <div className="vlog-modal-media">
          {playing && videoSrc ? (
            <video
              src={videoSrc}
              poster={imageSrc || undefined}
              controls
              autoPlay
              playsInline
              onPlay={recordView}
            />
          ) : (
            <>
              {imageSrc ? (
                <img src={imageSrc} alt="" />
              ) : videoSrc ? (
                <video
                  className="vlog-modal-thumbnail"
                  src={`${videoSrc}#t=1`}
                  preload="metadata"
                  muted
                  playsInline
                  aria-hidden="true"
                />
              ) : (
                <div className="vlog-modal-placeholder" />
              )}
              <button
                type="button"
                className="vlog-modal-play"
                onClick={() => videoSrc && setPlaying(true)}
                disabled={!videoSrc}
                aria-label="Reda vlogul"
              >
                <svg viewBox="0 0 110 130" aria-hidden="true">
                  <path
                    d="M6 4v122l98-61z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </>
          )}
        </div>

        <div className="vlog-modal-info">
          <div className="vlog-modal-main">
            <h2 id="vlog-modal-title">{vlog.title}</h2>

            <div className="vlog-modal-meta">
              <span>{views} views</span>
              {vlog.createdAt && <span>{timeAgo(vlog.createdAt)}</span>}
              {vlog.tags?.length > 0 && (
                <span className="vlog-modal-tags">
                  <span>Tags:</span>
                  {vlog.tags.map((tag) => (
                    <span key={tag} className="tag-chip">
                      {tag}
                    </span>
                  ))}
                </span>
              )}
            </div>

            {vlog.description && (
              <p className="vlog-modal-desc">{vlog.description}</p>
            )}

            <button
              type="button"
              className="comments-toggle"
              onClick={() => setShowComments((open) => !open)}
              aria-expanded={showComments}
            >
              {commentCount} Comments
            </button>

            {showComments && (
              <ul className="comments-list">
                {loadingComments && (
                  <li className="comments-empty">Se incarca comentariile...</li>
                )}
                {!loadingComments && comments.length === 0 && (
                  <li className="comments-empty">Niciun comentariu inca.</li>
                )}
                {comments.map((comment) => (
                  <li key={comment._id}>
                    <strong>{comment.author?.name || "Utilizator"}</strong>
                    <span>{comment.text}</span>
                  </li>
                ))}
              </ul>
            )}

            <form className="comment-form" onSubmit={submitComment}>
              <input
                aria-label="Scrie un comentariu"
                placeholder={user ? "Scrie un comentariu..." : "Autentifica-te pentru a comenta"}
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={500}
                disabled={!user}
              />
              <button type="submit" disabled={!user || !text.trim()}>
                Trimite
              </button>
            </form>

            {error && <p className="vlog-modal-error">{error}</p>}
          </div>

          <button
            type="button"
            className={liked ? "modal-like liked" : "modal-like"}
            onClick={toggleLike}
            aria-pressed={liked}
            aria-label={liked ? "Elimina votul" : "Voteaza"}
          >
            <Turtle />
            <span>{likes}</span>
          </button>
        </div>
      </section>
    </div>
  );
}

function Turtle() {
  return (
    <svg className="like-icon" viewBox="0 0 60 64" aria-hidden="true">
      <path d="M30 2l6 9H24z" fill="#3f9a3b" />
      <path d="M8 30l-6 10 10 2zM52 30l6 10-10 2z" fill="#3f9a3b" />
      <path d="M22 54l8 8 8-8z" fill="#3f9a3b" />
      <path
        d="M30 8c14 0 22 10 22 24S42 56 30 56 8 46 8 32 16 8 30 8z"
        fill="#f5a31a"
      />
      <path
        d="M30 18l8 5v9l-8 5-8-5v-9z"
        fill="none"
        stroke="#e2711d"
        strokeWidth="2.5"
      />
    </svg>
  );
}

function timeAgo(date) {
  const seconds = Math.max(0, (Date.now() - new Date(date).getTime()) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}
