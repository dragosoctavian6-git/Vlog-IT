import { useEffect, useRef, useState } from "react";
import { api, fileUrl } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/VideoPlayerModal.css";

export default function VideoPlayerModal({ vlog, onClose, onViewsChange }) {
  const { user } = useAuth();
  const viewRecorded = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [views, setViews] = useState(vlog.views ?? 0);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(true);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    api(`/vlogs/${vlog._id}/comments`)
      .then(({ comments: items }) => setComments(items))
      .catch((err) => setCommentError(err.message))
      .finally(() => setCommentsLoading(false));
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
      setCommentError(err.message);
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    const text = commentText.trim();
    if (!user || !text) return;
    try {
      const { comment } = await api(`/vlogs/${vlog._id}/comments`, {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      setComments((current) => [comment, ...current]);
      setCommentText("");
      setCommentError("");
    } catch (err) {
      setCommentError(err.message);
    }
  }

  return (
    <div className="vp-backdrop" onClick={onClose}>
      <div
        className="vp-modal"
        role="dialog"
        aria-modal="true"
        aria-label={vlog.title}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="vp-close"
          aria-label="Inchide"
          onClick={onClose}
        >
          ×
        </button>
        {playing ? (
          <video
            className="vp-video"
            src={fileUrl(vlog.videoUrl)}
            poster={vlog.imageUrl ? fileUrl(vlog.imageUrl) : undefined}
            controls
            autoPlay
            playsInline
            onPlay={recordView}
          />
        ) : (
          <div className="vp-preview">
            {vlog.imageUrl ? (
              <img
                className="vp-video"
                src={fileUrl(vlog.imageUrl)}
                alt={`Thumbnail pentru ${vlog.title}`}
              />
            ) : (
              <video
                className="vp-video"
                src={`${fileUrl(vlog.videoUrl)}#t=1`}
                preload="metadata"
                muted
                playsInline
                aria-hidden="true"
              />
            )}
            <button
              type="button"
              className="vp-play"
              onClick={() => setPlaying(true)}
              aria-label={`Reda ${vlog.title}`}
            >
              <svg viewBox="0 0 48 48" width="64" height="64" aria-hidden="true">
                <path
                  d="M12 6l28 18-28 18z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        )}
        <h3 className="vp-title">{vlog.title}</h3>
        <p className="vp-views">{views} vizualizari</p>
        <section className="vp-comments" aria-label="Comentarii">
          <h4>Comentarii ({comments.length})</h4>
          {commentsLoading ? (
            <p>Se incarca comentariile...</p>
          ) : comments.length ? (
            <ul>
              {comments.map((comment) => (
                <li key={comment._id}>
                  <strong>{comment.author?.name || "Utilizator"}</strong>
                  <span>{comment.text}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Niciun comentariu inca.</p>
          )}
          <form onSubmit={submitComment}>
            <input
              aria-label="Scrie un comentariu"
              placeholder={user ? "Scrie un comentariu..." : "Autentifica-te pentru a comenta"}
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              maxLength={500}
              disabled={!user}
            />
            <button type="submit" disabled={!user || !commentText.trim()}>
              Trimite
            </button>
          </form>
          {commentError && <p className="vp-error">{commentError}</p>}
        </section>
      </div>
    </div>
  );
}
