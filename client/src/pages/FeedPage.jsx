import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../lib/api.js";
import VlogCard from "../components/VlogCard.jsx";
import VlogModal from "../components/VlogModal.jsx";
import "../styles/FeedPage.css";

export default function FeedPage() {
  const [vlogs, setVlogs] = useState([]);
  const [viewsById, setViewsById] = useState({});
  const [openVlog, setOpenVlog] = useState(null);
  const [tags, setTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [search, setSearch] = useState("");
  const [tagSearch, setTagSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [error, setError] = useState("");
  const [tagsError, setTagsError] = useState("");
  const [loadingTags, setLoadingTags] = useState(true);
  const [loadingVlogs, setLoadingVlogs] = useState(true);

  useEffect(() => {
    let active = true;
    api("/tags")
      .then(({ tags: availableTags }) => {
        if (active) setTags(availableTags);
      })
      .catch((err) => {
        if (active) setTagsError(err.message);
      })
      .finally(() => {
        if (active) setLoadingTags(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtersRef = useRef(null);
  useEffect(() => {
    if (!filtersOpen) return undefined;
    function onMouseDown(event) {
      if (!filtersRef.current?.contains(event.target)) setFiltersOpen(false);
    }
    function onKeyDown(event) {
      if (event.key === "Escape") setFiltersOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [filtersOpen]);

  useEffect(() => {
    let active = true;
    const query = selectedTags.length
      ? `?tags=${encodeURIComponent(selectedTags.join(","))}`
      : "";
    setLoadingVlogs(true);
    setError("");
    api(`/vlogs${query}`)
      .then(({ vlogs: items }) => {
        if (active) setVlogs(items);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoadingVlogs(false);
      });
    return () => {
      active = false;
    };
  }, [selectedTags]);

  function toggleTag(tag) {
    setSelectedTags((current) =>
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag],
    );
  }

  function updateViews(id, views) {
    setViewsById((current) => ({ ...current, [id]: views }));
    setVlogs((current) =>
      current.map((vlog) => (vlog._id === id ? { ...vlog, views } : vlog)),
    );
    setOpenVlog((current) =>
      current?._id === id ? { ...current, views } : current,
    );
  }

  function updateLikes(id, likes, likesCount) {
    setVlogs((current) =>
      current.map((vlog) =>
        vlog._id === id ? { ...vlog, likes, likesCount } : vlog,
      ),
    );
    setOpenVlog((current) =>
      current?._id === id ? { ...current, likes, likesCount } : current,
    );
  }

  const visibleVlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return vlogs;
    return vlogs.filter(
      (vlog) =>
        vlog.title?.toLowerCase().includes(q) ||
        vlog.description?.toLowerCase().includes(q) ||
        vlog.tags?.some((tag) => tag.toLowerCase().includes(q)),
    );
  }, [vlogs, search]);
  const matchingTags = tags.filter((tag) =>
    tag.toLowerCase().includes(tagSearch.trim().toLowerCase()),
  );

  return (
    <main className="feed">
      <form
        className="feed-search"
        role="search"
        onSubmit={(e) => e.preventDefault()}
      >
        <input
          type="search"
          aria-label="Cauta vloguri"
          placeholder="Search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button type="submit" aria-label="Cauta">
          <SearchIcon />
        </button>
      </form>

      <div className="feed-layout">
        <section className="feed-panel feed-main" aria-labelledby="feed-title">
          <h1 id="feed-title">VLOGURI IT</h1>

          <div className="filters-wrap" ref={filtersRef}>
            <button
              type="button"
              className="filters-button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
            >
              <FilterIcon />
              Filters
              {selectedTags.length > 0 && (
                <span className="filters-count">{selectedTags.length}</span>
              )}
            </button>

            {filtersOpen && (
              <div
                className="filters-popover"
                role="dialog"
                aria-label="Filter by tags"
              >
                <h3>FILTER BY TAGS</h3>
                <input
                  aria-label="Cauta tag-uri"
                  placeholder="Search..."
                  value={tagSearch}
                  onChange={(event) => setTagSearch(event.target.value)}
                  autoFocus
                />
                <div className="tag-list">
                  {loadingTags ? (
                    <span className="filter-message">Se incarca tag-urile...</span>
                  ) : matchingTags.length ? (
                    matchingTags.map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        className={
                          selectedTags.includes(tag)
                            ? "tag-pill selected"
                            : "tag-pill"
                        }
                        aria-pressed={selectedTags.includes(tag)}
                        onClick={() => toggleTag(tag)}
                      >
                        {tag}
                      </button>
                    ))
                  ) : (
                    <span className="filter-message">
                      {tagsError || "Nu exista tag-uri care sa corespunda."}
                    </span>
                  )}
                </div>
                {tagsError && !loadingTags && matchingTags.length > 0 && (
                  <p className="feed-filter-error">{tagsError}</p>
                )}
                {selectedTags.length > 0 && (
                  <button
                    type="button"
                    className="clear-filters"
                    onClick={() => setSelectedTags([])}
                  >
                    Sterge filtrele
                  </button>
                )}
              </div>
            )}
          </div>

          {error && <p className="feed-error">{error}</p>}

          <div className="vlog-grid">
            {!loadingVlogs &&
              !error &&
              visibleVlogs.map((vlog) => (
                <VlogCard key={vlog._id} vlog={vlog} onOpen={setOpenVlog} />
              ))}
          </div>

          {loadingVlogs && <p className="feed-empty">Se incarca vlogurile...</p>}
          {!loadingVlogs && !error && visibleVlogs.length === 0 && (
            <p className="feed-empty">
              {vlogs.length === 0 && selectedTags.length > 0
                ? "Nu exista vloguri cu tag-urile selectate."
                : vlogs.length === 0
                ? "Inca nu exista vloguri. Revino curand!"
                : "Niciun vlog nu se potriveste cautarii."}
            </p>
          )}
        </section>

        <aside className="feed-side" aria-labelledby="liked-title">
          <div className="phone-decor" aria-hidden="true" />
          <div className="feed-panel feed-liked">
            <h2 id="liked-title">MOST LIKED</h2>
            <Leaderboard
              onOpen={setOpenVlog}
              onLikesChange={updateLikes}
              viewsById={viewsById}
            />
          </div>
        </aside>
      </div>
      {openVlog && (
        <VlogModal
          vlog={openVlog}
          onClose={() => setOpenVlog(null)}
          onViewsChange={updateViews}
          onLikesChange={updateLikes}
        />
      )}
    </main>
  );
}

function Leaderboard({ onOpen, onLikesChange, viewsById }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems((current) =>
      current.map((vlog) =>
        Object.prototype.hasOwnProperty.call(viewsById, vlog._id)
          ? { ...vlog, views: viewsById[vlog._id] }
          : vlog,
      ),
    );
  }, [viewsById]);

  useEffect(() => {
    api("/vlogs/leaderboard")
      .then(({ vlogs }) => setItems(vlogs))
      .catch(() => setItems([]));
  }, []);

  if (items.length === 0) {
    return <p className="feed-empty">Topul se va afisa dupa primele voturi.</p>;
  }

  return (
    <div className="liked-list">
      {items.map((vlog) => (
        <VlogCard
          key={vlog._id}
          vlog={vlog}
          variant="featured"
          onOpen={onOpen}
          onLikesChange={(id, likes, likesCount) => {
            setItems((current) =>
              current.map((item) =>
                item._id === id ? { ...item, likes, likesCount } : item,
              ),
            );
            onLikesChange(id, likes, likesCount);
          }}
        />
      ))}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="34"
      height="34"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    >
      <circle cx="10" cy="10" r="6.5" />
      <path d="M15 15l6 6" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="28"
      height="28"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3 4h18v3l-7 7v6l-4-2v-4L3 7z" />
    </svg>
  );
}
