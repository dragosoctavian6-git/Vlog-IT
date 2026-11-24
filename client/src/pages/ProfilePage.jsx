import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../lib/api.js";
import "../styles/profile.css";

function CameraIcon() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#111"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="6" width="18" height="14" rx="3" />
      <circle cx="12" cy="13" r="3.5" />
      <path d="M8 6l1.2-2h5.6L16 6" />
      <path d="M5.5 3.5h2" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#111"
      strokeWidth="1.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M3 3l18 18M21 3L3 21" />
    </svg>
  );
}

function ClipIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#fff"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7-7l9-9a3.3 3.3 0 0 1 4.7 4.7l-9 9a1.7 1.7 0 0 1-2.4-2.4l8.3-8.3" />
    </svg>
  );
}

function PlayIcon({ size = 48 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#111"
      strokeWidth="1.2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 5l11 7-11 7z" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="#111"
      aria-hidden="true"
    >
      <path d="M3 4h18v3l-7 7v6l-4-2v-4L3 7z" />
    </svg>
  );
}

function ProfileVlogCard({ vlog }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const views = vlog.views ?? 0;

  return (
    <article className="pv-card">
      <div className="pv-thumb">
        {vlog.thumbnailUrl ? (
          <img src={vlog.thumbnailUrl} alt={vlog.title} />
        ) : (
          <PlayIcon />
        )}
      </div>
      <div className="pv-meta">
        <h3 className="pv-title" title={vlog.title}>
          {vlog.title}
        </h3>
        <div className="pv-menu">
          <button
            type="button"
            className="pv-dots"
            aria-label="Optiuni"
            onClick={() => setMenuOpen((o) => !o)}
          >
            ⋮
          </button>
          {menuOpen && (
            <div className="pv-dropdown">
              <button type="button">Editeaza</button>
              <button type="button">Sterge</button>
            </div>
          )}
        </div>
      </div>
      <div className="pv-views">
        <span className="pv-tri" />
        {views}
      </div>
    </article>
  );
}

export default function ProfilePage() {
  // const { user } = useAuth();
  const { user: authUser } = useAuth();
  const user = authUser || {};
  const [vlogs, setVlogs] = useState([]);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState("newest");

  async function loadVlogs() {
    try {
      const { vlogs: allVlogs } = await api("/vlogs");
      setVlogs(allVlogs.filter((vlog) => vlog.creator?._id === user.id));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadVlogs();
  }, []);

  async function createVlog(event) {
    event.preventDefault();
    setError("");
    try {
      await api("/vlogs", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          tags: tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        }),
      });
      setTitle("");
      setDescription("");
      setTags("");
      setVideoFile(null);
      setShowCreate(false);
      await loadVlogs();
    } catch (err) {
      setError(err.message);
    }
  }

  const sortedVlogs = useMemo(() => {
    const list = [...vlogs];
    if (sort === "oldest")
      list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else if (sort === "views")
      list.sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list;
  }, [vlogs, sort]);

  return (
    <main className={`profile-page${showCreate ? " modal-open" : ""}`}>
      <img
        className="profile-bg profile-bg-people"
        src="/images/people.png"
        alt=""
        aria-hidden="true"
      />
      <img
        className="profile-bg profile-bg-phone"
        src="/images/selfie_stick.png"
        alt=""
        aria-hidden="true"
      />

      <section className="profile-panel">
        <header className="profile-header">
          <div className="profile-avatar">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} />
            ) : (
              <CameraIcon />
            )}
          </div>
          <div className="profile-info">
            <h1 className="profile-name">{user.name}</h1>
            <div className="profile-row">
              <span className="profile-subs">
                Subscribers : {user.subscribers ?? 0}
              </span>
              <button type="button" className="btn-dark">
                Edit Profile
              </button>
            </div>
          </div>
        </header>

        <div className="profile-toolbar">
          <button
            type="button"
            className="btn-dark"
            onClick={() => setShowCreate(true)}
          >
            Create Post
          </button>
          <h2 className="profile-section-title">My Vlogs</h2>
          <div className="filters-wrap">
            <button
              type="button"
              className="btn-dark btn-filters"
              onClick={() => setShowFilters((s) => !s)}
            >
              <FilterIcon /> Filters
            </button>
            {showFilters && (
              <div className="filters-dropdown">
                <button
                  type="button"
                  className={sort === "newest" ? "active" : ""}
                  onClick={() => {
                    setSort("newest");
                    setShowFilters(false);
                  }}
                >
                  Cele mai noi
                </button>
                <button
                  type="button"
                  className={sort === "oldest" ? "active" : ""}
                  onClick={() => {
                    setSort("oldest");
                    setShowFilters(false);
                  }}
                >
                  Cele mai vechi
                </button>
                <button
                  type="button"
                  className={sort === "views" ? "active" : ""}
                  onClick={() => {
                    setSort("views");
                    setShowFilters(false);
                  }}
                >
                  Cele mai vizionate
                </button>
              </div>
            )}
          </div>
        </div>

        {error && <p className="profile-error">{error}</p>}

        <div className="pv-grid">
          {sortedVlogs.map((vlog) => (
            <ProfileVlogCard key={vlog._id} vlog={vlog} />
          ))}
        </div>
        {vlogs.length === 0 && (
          <p className="profile-empty">Nu ai postat inca niciun vlog.</p>
        )}
      </section>

      {showCreate && (
        <>
          <div
            className="create-backdrop"
            onClick={() => setShowCreate(false)}
          />
          <form className="create-modal" onSubmit={createVlog}>
            <button
              type="button"
              className="create-close"
              aria-label="Inchide"
              onClick={() => setShowCreate(false)}
            >
              <CloseIcon />
            </button>

            <div className="create-upload">
              <label className="create-upload-btn">
                <ClipIcon />
                <span>{videoFile ? videoFile.name : "Upload video"}</span>
                <input
                  type="file"
                  accept="video/*"
                  hidden
                  onChange={(e) => setVideoFile(e.target.files[0] || null)}
                />
              </label>
            </div>

            <div className="create-fields">
              <input
                className="create-input"
                placeholder="Video name:"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength="120"
              />
              <textarea
                className="create-input create-textarea"
                placeholder="Description:"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                maxLength="2000"
                rows="2"
              />
              <input
                className="create-input"
                placeholder="Tags:"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
              {error && <p className="create-error">{error}</p>}
              <button type="submit" className="create-submit">
                Post vlog
              </button>
            </div>
          </form>
        </>
      )}
    </main>
  );
}
