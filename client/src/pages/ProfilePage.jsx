import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { api, fileUrl } from "../lib/api.js";
import "../styles/ProfilePage.css";
import VlogModal from "../components/VlogModal.jsx";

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

function captureFrame(file, atSeconds = 1, maxWidth = 640) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";

    const done = (blob) => {
      URL.revokeObjectURL(url);
      resolve(blob);
    };

    video.onerror = () => done(null);
    video.onloadedmetadata = () => {
      const last = Number.isFinite(video.duration) ? video.duration - 0.1 : 0;
      video.currentTime = Math.max(Math.min(atSeconds, last), 0.01);
    };
    video.onseeked = () => {
      const scale = Math.min(1, maxWidth / video.videoWidth);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      canvas
        .getContext("2d")
        .drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(done, "image/jpeg", 0.85);
    };

    video.src = url;
  });
}

function VlogThumb({ vlog, iconSize = 48 }) {
  if (vlog.imageUrl) {
    return <img src={fileUrl(vlog.imageUrl)} alt={vlog.title} />;
  }
  if (vlog.videoUrl) {
    return (
      <video
        src={`${fileUrl(vlog.videoUrl)}#t=1`}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
      />
    );
  }
  return <PlayIcon size={iconSize} />;
}

function ProfileVlogCard({ vlog, onOpenDetails, onPlay }) {
  const views = vlog.views ?? 0;
  const playable = Boolean(vlog.videoUrl);

  return (
    <article className="pv-card">
      <div
        className={`pv-thumb${playable ? " playable" : ""}`}
        onClick={() => playable && onPlay(vlog)}
        role={playable ? "button" : undefined}
        tabIndex={playable ? 0 : undefined}
        aria-label={playable ? `Reda ${vlog.title}` : undefined}
        onKeyDown={(e) => {
          if (playable && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onPlay(vlog);
          }
        }}
      >
        <VlogThumb vlog={vlog} />
        {playable && (
          <span className="pv-play" aria-hidden="true">
            ▶
          </span>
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
            aria-label="Detalii video"
            onClick={() => onOpenDetails(vlog)}
          >
            ⋮
          </button>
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
  const { user: authUser, setUser } = useAuth();
  const user = authUser || {};

  const [vlogs, setVlogs] = useState([]);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [posting, setPosting] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedVlog, setSelectedVlog] = useState(null);
  const [vlogDraft, setVlogDraft] = useState({
    title: "",
    description: "",
    tags: "",
  });
  const [savingVlog, setSavingVlog] = useState(false);
  const [vlogEditError, setVlogEditError] = useState("");
  const [playingVlog, setPlayingVlog] = useState(null);

  // filtre
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState("newest");
  const filtersRef = useRef(null);
  const vlogDescriptionRef = useRef(null);

  // edit profile
  const [showEdit, setShowEdit] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");

  async function loadVlogs() {
    try {
      const { vlogs: mine } = await api("/vlogs/mine");
      setVlogs(mine);
    } catch (err) {
      setError(err.message);
    }
  }

  function updateViews(id, views) {
    setVlogs((current) =>
      current.map((vlog) => (vlog._id === id ? { ...vlog, views } : vlog)),
    );
    setPlayingVlog((current) =>
      current?._id === id ? { ...current, views } : current,
    );
  }

  function updateLikes(id, likes, likesCount) {
    setVlogs((current) =>
      current.map((vlog) =>
        vlog._id === id ? { ...vlog, likes, likesCount } : vlog,
      ),
    );
    setPlayingVlog((current) =>
      current?._id === id ? { ...current, likes, likesCount } : current,
    );
  }

  useEffect(() => {
    loadVlogs();
  }, []);

  useEffect(() => {
    if (!selectedVlog) return;
    const onKey = (e) => e.key === "Escape" && setSelectedVlog(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedVlog]);

  useEffect(() => {
    const textarea = vlogDescriptionRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [selectedVlog, vlogDraft.description]);

  // inchide dropdown-ul de filtre la click in afara lui
  useEffect(() => {
    if (!showFilters) return;
    const onClick = (e) => {
      if (filtersRef.current && !filtersRef.current.contains(e.target)) {
        setShowFilters(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [showFilters]);

  async function createVlog(event) {
    event.preventDefault();
    setError("");
    setPosting(true);
    try {
      const form = new FormData();
      form.append("title", title);
      form.append("description", description);
      form.append("tags", tags);

      if (videoFile) {
        form.append("video", videoFile);
        const frame = await captureFrame(videoFile);
        if (frame) form.append("thumbnail", frame, "thumbnail.jpg");
      }

      await api("/vlogs", { method: "POST", body: form });
      setTitle("");
      setDescription("");
      setTags("");
      setVideoFile(null);
      setShowCreate(false);
      await loadVlogs();
    } catch (err) {
      setError(err.message);
    } finally {
      setPosting(false);
    }
  }

  async function deleteVlog() {
    if (!selectedVlog) return;
    setError("");
    try {
      await api(`/vlogs/${selectedVlog._id}`, { method: "DELETE" });
      setSelectedVlog(null);
      await loadVlogs();
    } catch (err) {
      setError(err.message);
    }
  }

  function openVlogDetails(vlog) {
    setSelectedVlog(vlog);
    setVlogDraft({
      title: vlog.title || "",
      description: vlog.description || "",
      tags: vlog.tags?.join(", ") || "",
    });
    setVlogEditError("");
  }

  const vlogHasChanges =
    selectedVlog &&
    (vlogDraft.title !== selectedVlog.title ||
      vlogDraft.description !== selectedVlog.description ||
      vlogDraft.tags !== (selectedVlog.tags?.join(", ") || ""));

  async function saveVlog(event) {
    event.preventDefault();
    if (!selectedVlog || !vlogHasChanges) return;

    setVlogEditError("");
    setSavingVlog(true);
    try {
      const { vlog: updated } = await api(`/vlogs/${selectedVlog._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: vlogDraft.title.trim(),
          description: vlogDraft.description.trim(),
          tags: vlogDraft.tags,
        }),
      });
      setVlogs((current) =>
        current.map((vlog) => (vlog._id === updated._id ? updated : vlog)),
      );
      setSelectedVlog(updated);
      setVlogDraft({
        title: updated.title,
        description: updated.description,
        tags: updated.tags?.join(", ") || "",
      });
    } catch (err) {
      setVlogEditError(err.message);
    } finally {
      setSavingVlog(false);
    }
  }

  // ---------- Edit profile ----------
  function openEdit() {
    setEditName(user.name || "");
    setEditPhone(user.phone || "");
    setEditError("");
    setShowEdit(true);
  }

  async function saveProfile(event) {
    event.preventDefault();
    setEditError("");
    setSaving(true);
    try {
      const { user: updated } = await api("/auth/me", {
        method: "PUT",
        body: JSON.stringify({
          name: editName.trim(),
          phone: editPhone.trim(),
        }),
      });
      setUser(updated);
      setShowEdit(false);
    } catch (err) {
      setEditError(err.message);
    } finally {
      setSaving(false);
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
    <main
      className={`profile-page${
        showCreate || showEdit ? " modal-open" : ""
      }${showEdit ? " edit-modal-open" : ""}`}
    >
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
              <button type="button" className="btn-dark" onClick={openEdit}>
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
          <div className="filters-wrap" ref={filtersRef}>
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

        {error && !showCreate && <p className="profile-error">{error}</p>}

        <div className="pv-grid">
          {sortedVlogs.map((vlog) => (
            <ProfileVlogCard
              key={vlog._id}
              vlog={vlog}
              onOpenDetails={openVlogDetails}
              onPlay={setPlayingVlog}
            />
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
              <button
                type="submit"
                className="create-submit"
                disabled={posting}
              >
                {posting ? "Posting..." : "Post vlog"}
              </button>
            </div>
          </form>
        </>
      )}

      {showEdit && (
        <>
          <div className="create-backdrop" onClick={() => setShowEdit(false)} />
          <form
            className="profile-edit-modal"
            onSubmit={saveProfile}
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-edit-title"
          >
            <button
              type="button"
              className="create-close"
              aria-label="Inchide"
              onClick={() => setShowEdit(false)}
            >
              <CloseIcon />
            </button>

            <h2 id="profile-edit-title">Edit profile</h2>
            <div className="profile-edit-fields">
              <label>
                <span>Nume</span>
                <input
                  placeholder="Numele complet"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  maxLength="160"
                />
              </label>
              <label>
                <span>Număr de telefon</span>
                <input
                  type="tel"
                  placeholder="Număr de telefon"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  required
                  maxLength="16"
                  pattern="\+?[0-9\s-]{9,15}"
                  title="Introdu un număr de telefon valid."
                />
              </label>
              {editError && <p className="profile-edit-error">{editError}</p>}
              <button
                type="submit"
                className="profile-edit-submit"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </>
      )}

      {selectedVlog && (
        <>
          <div className="vd-backdrop" onClick={() => setSelectedVlog(null)} />
          <div
            className="vd-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Detalii video"
          >
            <button
              type="button"
              className="create-close"
              aria-label="Inchide"
              onClick={() => setSelectedVlog(null)}
            >
              <CloseIcon />
            </button>

            <div className="vd-preview">
              <VlogThumb vlog={selectedVlog} iconSize={56} />
              {selectedVlog.videoUrl && (
                <button
                  type="button"
                  className="vd-preview-play"
                  aria-label={`Reda ${selectedVlog.title}`}
                  onClick={() => {
                    setSelectedVlog(null);
                    setPlayingVlog(selectedVlog);
                  }}
                >
                  <PlayIcon size={56} />
                </button>
              )}
            </div>

            <form id="edit-vlog-form" className="vd-fields" onSubmit={saveVlog}>
              <label className="vd-field">
                <span>Video name:</span>
                <input
                  value={vlogDraft.title}
                  onChange={(event) =>
                    setVlogDraft((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  required
                  maxLength="120"
                  disabled={savingVlog}
                />
              </label>
              <label className="vd-field">
                <span>Description:</span>
                <textarea
                  ref={vlogDescriptionRef}
                  value={vlogDraft.description}
                  onChange={(event) =>
                    setVlogDraft((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  required
                  maxLength="2000"
                  rows="2"
                  disabled={savingVlog}
                />
              </label>
              <label className="vd-field">
                <span>Tags:</span>
                <input
                  value={vlogDraft.tags}
                  onChange={(event) =>
                    setVlogDraft((current) => ({
                      ...current,
                      tags: event.target.value,
                    }))
                  }
                  disabled={savingVlog}
                />
              </label>
              {vlogEditError && (
                <p className="vd-edit-error">{vlogEditError}</p>
              )}
            </form>
            <div className="vd-actions">
              <button
                type="submit"
                form="edit-vlog-form"
                className="vd-save"
                disabled={!vlogHasChanges || savingVlog}
              >
                Save
              </button>
              <button
                type="button"
                className="vd-delete"
                onClick={deleteVlog}
                disabled={savingVlog}
              >
                Delete video
              </button>
            </div>
          </div>
        </>
      )}
      {playingVlog && (
        <VlogModal
          vlog={playingVlog}
          onClose={() => setPlayingVlog(null)}
          onViewsChange={updateViews}
          onLikesChange={updateLikes}
        />
      )}
    </main>
  );
}
