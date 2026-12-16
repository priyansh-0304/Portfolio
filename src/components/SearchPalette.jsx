import { useEffect, useMemo, useRef, useState } from "react";
import { PAGES, PROJECTS, TRACKS } from "../data/data";
import { useBodyLock } from "../lib/hooks";

const FILTERS = [{ id: "all", label: "Everything" }, ...TRACKS.map((t) => ({ id: t.id, label: t.label }))];

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="10.8" cy="10.8" r="6.4" />
      <path d="m15.6 15.6 4.2 4.2" />
    </svg>
  );
}

export default function SearchPalette({ onClose, onOpenProject, navigate }) {
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState("all");
  const [active, setActive] = useState(0);
  const activeRef = useRef(null);
  useBodyLock(true);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (haystack) => !q || haystack.toLowerCase().includes(q);

    const projects = PROJECTS.filter((project) => {
      if (track !== "all" && !project.tracks.includes(track)) return false;
      return matches(
        [
          project.title,
          project.sub,
          project.category,
          project.stack.join(" "),
          project.tracks.join(" "),
          project.desc,
        ].join(" "),
      );
    })
      .slice(0, 7)
      .map((project) => ({ kind: "project", key: project.id, project }));

    const pages = PAGES.filter((page) => matches(`${page.label} ${page.hint}`)).map((page) => ({
      kind: "page",
      key: page.id,
      page,
    }));

    return [...projects, ...pages];
  }, [query, track]);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [active]);

  useEffect(() => {
    const onWindowKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onWindowKey);
    return () => window.removeEventListener("keydown", onWindowKey);
  }, [onClose]);

  const safeActive = Math.min(active, Math.max(results.length - 1, 0));

  const choose = (item) => {
    if (!item) return;
    if (item.kind === "project") onOpenProject(item.project);
    else navigate(item.page.path);
    onClose();
  };

  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(results[safeActive]);
    }
  };

  let cursor = -1;
  const label = (text) => <p className="palette__group mono">{text}</p>;

  return (
    <div className="palette" role="dialog" aria-modal="true" aria-label="Search">
      <button type="button" className="palette__scrim" aria-label="Close search" onClick={onClose} tabIndex={-1} />
      <div className="palette__panel" onKeyDown={onKeyDown}>
        <div className="palette__input-row">
          <span className="palette__icon">
            <SearchIcon />
          </span>
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            placeholder="Search projects, pages, stacks…"
            aria-label="Search projects and pages"
            spellCheck="false"
          />
          <kbd className="mono">ESC</kbd>
        </div>

        <div className="palette__chips" role="group" aria-label="Filter by track">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`palette__chip mono ${track === filter.id ? "is-on" : ""}`}
              onClick={() => {
                setTrack(filter.id);
                setActive(0);
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="palette__results">
          {results.length === 0 && (
            <p className="palette__empty">
              Nothing matches “{query}”. Try a stack like <em>pgvector</em> or a page like <em>info</em>.
            </p>
          )}

          {results.map((item) => {
            cursor += 1;
            const index = cursor;
            const showLabel =
              index === 0 || results[index - 1].kind !== item.kind
                ? item.kind === "project"
                  ? "Projects"
                  : "Pages"
                : null;

            return (
              <div key={`${item.kind}-${item.key}`}>
                {showLabel && label(showLabel)}
                {item.kind === "project" ? (
                  <button
                    type="button"
                    ref={index === safeActive ? activeRef : null}
                    className={`palette__row ${index === safeActive ? "is-active" : ""}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(item)}
                  >
                    <span className="mono palette__no">№ {item.project.no}</span>
                    <span className="palette__name">{item.project.title}</span>
                    <span className="mono palette__meta">
                      {item.project.category} · {item.project.year}
                    </span>
                    <span className="palette__arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    ref={index === safeActive ? activeRef : null}
                    className={`palette__row ${index === safeActive ? "is-active" : ""}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(item)}
                  >
                    <span className="mono palette__no">Page</span>
                    <span className="palette__name">{item.page.label}</span>
                    <span className="mono palette__meta">{item.page.hint}</span>
                    <span className="palette__arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="palette__foot mono">
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
