import { useEffect, useState } from "react";
import { api, fileUrl } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function VlogCard({
  vlog,
  variant = "default",
  onOpen,
  onLikesChange,
}) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(
    Boolean(user && vlog.likes?.some((id) => String(id) === String(user.id))),
  );
  const [likes, setLikes] = useState(
    vlog.likesCount ?? vlog.likes?.length ?? 0,
  );
  const [error, setError] = useState("");
  const [likePending, setLikePending] = useState(false);

  useEffect(() => {
    setLiked(
      Boolean(user && vlog.likes?.some((id) => String(id) === String(user.id))),
    );
    setLikes(vlog.likesCount ?? vlog.likes?.length ?? 0);
  }, [user?.id, vlog.likes]);

  async function toggleLike() {
    if (!user || likePending) {
      if (!user) {
        setError("Autentifica-te pentru a vota.");
      }
      return;
    }
    setLikePending(true);
    try {
      const result = await api(`/vlogs/${vlog._id}/like`, { method: "POST" });
      const userId = String(user.id);
      const nextLikes = (vlog.likes || []).filter(
        (id) => String(id) !== userId,
      );
      if (result.liked) nextLikes.push(userId);
      setLiked(result.liked);
      setLikes(result.likes);
      onLikesChange?.(vlog._id, nextLikes, result.likes);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLikePending(false);
    }
  }

  return (
    <article className={`vlog-card ${variant}`}>
      <div
        className="vlog-thumb"
        onClick={() => onOpen?.(vlog)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter") onOpen?.(vlog);
        }}
        style={{ cursor: onOpen ? "pointer" : "default" }}
      >
        {vlog.imageUrl ? (
          <img
            src={fileUrl(vlog.imageUrl)}
            alt={`Thumbnail pentru ${vlog.title}`}
            className="vlog-image"
            loading="lazy"
          />
        ) : vlog.videoUrl ? (
          <video
            src={`${fileUrl(vlog.videoUrl)}#t=1`}
            className="vlog-image vlog-video"
            preload="metadata"
            muted
            playsInline
            tabIndex={-1}
            aria-label={`Thumbnail pentru ${vlog.title}`}
          />
        ) : (
          <div className="vlog-image placeholder" />
        )}
        <span className="play-icon" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="56" height="56">
            <path
              d="M12 6l28 18-28 18z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      <div className="vlog-head">
        <h3
          onClick={() => onOpen?.(vlog)}
          style={{ cursor: onOpen ? "pointer" : "default" }}
        >
          {vlog.title}
        </h3>
        <button
          type="button"
          className={liked ? "like-button liked" : "like-button"}
          onClick={toggleLike}
          disabled={likePending}
          aria-pressed={liked}
          aria-label={liked ? "Elimina votul" : "Voteaza"}
        >
          <LikeIcon />
          <span>{likes}</span>
        </button>
      </div>

      <p className="vlog-views">
        {vlog.views ?? 0} views
        {vlog.creator?.name && (
          <span className="vlog-author"> · de {vlog.creator.name}</span>
        )}
      </p>

      {vlog.tags?.length > 0 && (
        <div className="vlog-tags">
          <span className="tags-label">Tags:</span>
          {vlog.tags.map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
            </span>
          ))}
        </div>
      )}

      {error && <small className="card-error">{error}</small>}
    </article>
  );
}

function LikeIcon() {
  return (
    <img
      className="like-icon"
      src="/images/testoasa.png"
      alt=""
      aria-hidden="true"
    />
  );
}
