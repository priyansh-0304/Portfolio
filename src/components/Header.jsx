import { useEffect, useRef, useState } from "react";
import { PAGES, PROFILE, RESUME_URL } from "../data/data";
import { useBodyLock } from "../lib/hooks";

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="12" cy="12" r="4.1" />
      <path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M20 14.4A8.2 8.2 0 0 1 9.6 4a8.3 8.3 0 1 0 10.4 10.4Z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="10.8" cy="10.8" r="6.4" />
      <path d="m15.6 15.6 4.2 4.2" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Header({
  route,
  navigate,
  view,
  setView,
  theme,
  toggleTheme,
  onSearch,
  surface,
}) {
  const [helpOpen, setHelpOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const helpRef = useRef(null);
  const viewKind = route.name === "work" ? "work" : "index";
  const showViews = ["index", "work", "project"].includes(route.name);
  const active = route.name === "project" ? "index" : route.name;

  useBodyLock(menuOpen);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    if (!helpOpen) return undefined;
    const onDown = (event) => {
      if (helpRef.current && !helpRef.current.contains(event.target)) setHelpOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setHelpOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [helpOpen]);

  const go = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const pickView = (next) => {
    setView(next);
    setMenuOpen(false);
  };

  return (
    <>
      <header className={`chrome chrome--${surface} ${theme === "dark" ? "chrome--dark" : ""}`}>
        <a
          className="chrome__logo"
          href="#/"
          onClick={(event) => {
            event.preventDefault();
            go("/");
          }}
        >
          <span className="chrome__logo-mark" aria-hidden="true" />
          <span className="chrome__logo-text">Priyansh Arora</span>
          <span className="chrome__logo-year" aria-hidden="true">
            26
          </span>
        </a>

        <nav className="chrome__nav" aria-label="Primary">
          {PAGES.map((page) => (
            <a
              key={page.id}
              href={`#${page.path}`}
              className={active === page.id ? "is-active" : ""}
              aria-current={active === page.id ? "page" : undefined}
              onClick={(event) => {
                event.preventDefault();
                go(page.path);
              }}
            >
              {page.label}
            </a>
          ))}
        </nav>

        <div className="chrome__actions">
          {showViews && (
            <div className="seg seg--chrome" role="group" aria-label="View">
              {viewKind === "index" ? (
                <>
                  <button
                    type="button"
                    className={view === "gallery" ? "is-on" : ""}
                    onClick={() => setView("gallery")}
                    aria-pressed={view === "gallery"}
                  >
                    Gallery
                  </button>
                  <button
                    type="button"
                    className={view === "list" ? "is-on" : ""}
                    onClick={() => setView("list")}
                    aria-pressed={view === "list"}
                  >
                    List
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className={view === "line" ? "is-on" : ""}
                    onClick={() => setView("line")}
                    aria-pressed={view === "line"}
                  >
                    Line
                  </button>
                  <button
                    type="button"
                    className={view === "list" ? "is-on" : ""}
                    onClick={() => setView("list")}
                    aria-pressed={view === "list"}
                  >
                    List
                  </button>
                </>
              )}
            </div>
          )}

          <button type="button" className="chrome__search" onClick={onSearch} aria-label="Search projects" title="Search projects (⌘K)">
            <SearchIcon />
            <span>Search</span>
            <kbd>⌘K</kbd>
          </button>

          <button
            type="button"
            className="chrome__icon"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>

          <div className="chrome__help" ref={helpRef}>
            <button
              type="button"
              className={`chrome__help-btn ${helpOpen ? "is-open" : ""}`}
              onClick={() => setHelpOpen((open) => !open)}
              aria-expanded={helpOpen}
              aria-haspopup="true"
            >
              Help <span aria-hidden="true">{helpOpen ? "−" : "+"}</span>
            </button>
            {helpOpen && (
              <div className="help" role="dialog" aria-label="Contact and help">
                <p className="mono help__kicker">Need something?</p>
                <a className="help__mail" href={`mailto:${PROFILE.email}`}>
                  {PROFILE.email}
                </a>
                <div className="help__rows">
                  <a href={`mailto:${PROFILE.email}?subject=Role%20opportunity`}>
                    <span>Roles & hiring</span>
                    <em>Full-time AI/ML, from 2026</em>
                    <ArrowIcon />
                  </a>
                  <a href="https://github.com/priyansh-0304" target="_blank" rel="noreferrer">
                    <span>GitHub</span>
                    <em>Source for all thirteen projects</em>
                    <ArrowIcon />
                  </a>
                  <a href="https://www.linkedin.com/in/priyansh-arora1703/" target="_blank" rel="noreferrer">
                    <span>LinkedIn</span>
                    <em>Work history and messages</em>
                    <ArrowIcon />
                  </a>
                  <a href={RESUME_URL} target="_blank" rel="noreferrer">
                    <span>Résumé</span>
                    <em>One-page PDF, November 2026</em>
                    <ArrowIcon />
                  </a>
                </div>
                <p className="mono help__kicker help__keys-title">Keyboard</p>
                <div className="help__keys mono">
                  <p>
                    <span>
                      <kbd>←</kbd>
                      <kbd>→</kbd>
                    </span>
                    <span>Step between prints</span>
                  </p>
                  <p>
                    <span>
                      <kbd>Fn</kbd>+<kbd>←</kbd>/<kbd>→</kbd>
                    </span>
                    <span>First / last print</span>
                  </p>
                  <p>
                    <span>
                      <kbd>⌘K</kbd>
                    </span>
                    <span>Search projects</span>
                  </p>
                  <p>
                    <span>
                      <kbd>Esc</kbd>
                    </span>
                    <span>Close dialogues</span>
                  </p>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`chrome__burger ${menuOpen ? "is-open" : ""}`}
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Menu"
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="mobile-menu__top">
            <span className="mono">Index — 2026</span>
            <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              Close ✕
            </button>
          </div>
          <nav className="mobile-menu__nav">
            {PAGES.map((page, i) => (
              <a
                key={page.id}
                href={`#${page.path}`}
                onClick={(event) => {
                  event.preventDefault();
                  go(page.path);
                }}
              >
                <span className="mono">0{i + 1}</span>
                <strong>{page.label}</strong>
                <em>{page.hint}</em>
              </a>
            ))}
          </nav>
          <div className="mobile-menu__foot">
            {showViews && (
              <div className="seg" role="group" aria-label="View">
                {viewKind === "index" ? (
                  <>
                    <button type="button" className={view === "gallery" ? "is-on" : ""} onClick={() => pickView("gallery")}>
                      Gallery
                    </button>
                    <button type="button" className={view === "list" ? "is-on" : ""} onClick={() => pickView("list")}>
                      List
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className={view === "line" ? "is-on" : ""} onClick={() => pickView("line")}>
                      Line
                    </button>
                    <button type="button" className={view === "list" ? "is-on" : ""} onClick={() => pickView("list")}>
                      List
                    </button>
                  </>
                )}
              </div>
            )}
            <div className="mobile-menu__links">
              <a href={`mailto:${PROFILE.email}`}>Email</a>
              <a href="https://github.com/priyansh-0304" target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a href="https://www.linkedin.com/in/priyansh-arora1703/" target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <button type="button" onClick={toggleTheme}>
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
