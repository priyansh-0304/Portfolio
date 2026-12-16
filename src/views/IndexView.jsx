import { lazy, Suspense, useRef, useState } from "react";
import ProjectList from "../components/ProjectList";
import { PROFILE, PROJECTS } from "../data/data";
import { usePersistedState } from "../lib/hooks";

const GalleryRoom = lazy(() => import("../three/GalleryRoom"));

function pad(n) {
  return String(n).padStart(2, "0");
}

function GalleryIndex({ onOpen, navigate, setView, reducedMotion, theme, focused, setFocused }) {
  const [failed, setFailed] = useState(false);
  const controls = useRef(null);
  const current = PROJECTS[focused] ?? PROJECTS[0];
  const lead = current.metrics?.[0];

  return (
    <div className="room-wrap">
      {failed ? (
        <div className="room__fallback" role="status">
          <p className="mono">The 3D room needs WebGL, which this browser could not start.</p>
          <button type="button" className="link-arrow" onClick={() => setView("list")}>
            Open the list instead <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="room__loading" role="status">
              <span className="mono">Preparing the gallery…</span>
            </div>
          }
        >
          <GalleryRoom
            projects={PROJECTS}
            onOpen={onOpen}
            onFocus={setFocused}
            onError={() => setFailed(true)}
            reducedMotion={reducedMotion}
            controlsRef={controls}
            theme={theme}
            initialIndex={focused}
          />
        </Suspense>
      )}
      <div className="room__shade" aria-hidden="true" />

      <div className="room__hud">
        <div className="room__top mono">
          <span className="room__count" aria-hidden="true">
            {pad(focused + 1)} / {pad(PROJECTS.length)} — {current.short.toUpperCase()}
          </span>
        </div>

        <div className="room__bottom">
          <div className="room__title-block">
            <p className="mono room__kicker" aria-live="polite" aria-atomic="true">
              {current.title} · {current.category}
              {lead ? ` · ${lead.value} ${lead.label}` : ""}
            </p>
            <h1 className="room__title">
              Selected <span>work</span>
            </h1>
            <div className="room__actions">
              <button type="button" className="link-arrow" onClick={() => onOpen(current)}>
                Open {current.short} <span aria-hidden="true">→</span>
              </button>
              <button type="button" className="room__browse mono" onClick={() => navigate("/work")}>
                Browse all {PROJECTS.length} prints
              </button>
              <span className="mono room__hint">{PROJECTS.length} prints — drag to walk, tap to open</span>
            </div>
          </div>

          <div className="room__side">
            <div className="room__arrows">
              <button
                type="button"
                aria-label="Previous print"
                onClick={() => controls.current?.step(1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next print"
                onClick={() => controls.current?.step(-1)}
              >
                →
              </button>
            </div>
            <p className="mono room__instructions">
              Drag or scroll to walk round
              <br />
              Tap a print to look closer
            </p>
          </div>
        </div>
      </div>
      <div className="room__ticks" role="group" aria-label="Jump to a print">
        {PROJECTS.map((project, i) => (
          <button
            key={project.id}
            type="button"
            className={i === focused ? "is-on" : ""}
            aria-label={`Go to ${project.title}`}
            aria-current={i === focused ? "true" : undefined}
            onClick={() => controls.current?.goTo(i)}
          />
        ))}
      </div>
    </div>
  );
}

function ListIndex({ onOpen, currentId }) {
  return (
    <section className="archive">
      <header className="archive__head">
        <p className="mono archive__kicker">Index — {PROJECTS.length} prints</p>
        <h1 className="archive__title">
          Selected <em>work</em>
        </h1>
        <div className="archive__intro">
          <p>
            Thirteen systems across retrieval, agents, inference infrastructure, full-stack products and
            analytics. Each print carries the number worth asking about.
          </p>
          <p className="mono">
            {PROFILE.availability}
            <br />
            {PROFILE.location}
          </p>
        </div>
      </header>
      <ProjectList projects={PROJECTS} onOpen={onOpen} currentId={currentId} />
      <div className="archive__foot mono">
        <span>End of index</span>
        <span>2025 — 2026</span>
      </div>
    </section>
  );
}

export default function IndexView({ view, onOpen, navigate, setView, reducedMotion, theme }) {
  const [focusedRaw, setFocusedRaw] = usePersistedState("pa:focus", 0);
  const focused = Math.min(Math.max(focusedRaw, 0), PROJECTS.length - 1);
  if (view === "list") return <ListIndex onOpen={onOpen} currentId={PROJECTS[focused]?.id} />;
  return (
    <GalleryIndex
      onOpen={onOpen}
      navigate={navigate}
      setView={setView}
      reducedMotion={reducedMotion}
      theme={theme}
      focused={focused}
      setFocused={setFocusedRaw}
    />
  );
}
