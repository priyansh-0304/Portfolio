import { useEffect, useMemo, useRef, useState } from "react";
import Poster from "../components/Poster";
import ProjectList from "../components/ProjectList";
import { PROJECTS, PROFILE, TRACKS } from "../data/data";

const FILTERS = [{ id: "all", label: "All" }, ...TRACKS.map((t) => ({ id: t.id, label: t.label }))];

function Chips({ filter, setFilter, projects }) {
  return (
    <div className="chips" role="group" aria-label="Filter projects by track">
      {FILTERS.map((f) => {
        const count =
          f.id === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.tracks.includes(f.id)).length;
        return (
          <button
            key={f.id}
            type="button"
            className={`chip ${filter === f.id ? "is-on" : ""}`}
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
          >
            {f.label} <span>{String(count).padStart(2, "0")}</span>
          </button>
        );
      })}
      <span className="chips__count mono">{projects.length} prints</span>
    </div>
  );
}

function LineView({ projects, onOpen, filter, setFilter }) {
  const scroller = useRef(null);
  const drag = useRef({ active: false, x: 0, scroll: 0, moved: 0, captured: false });

  useEffect(() => {
    const el = scroller.current;
    if (!el) return undefined;
    el.scrollLeft = 0;
    const onWheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [projects]);

  const onPointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const el = scroller.current;
    if (!el) return;
    drag.current = { active: true, x: event.clientX, scroll: el.scrollLeft, moved: 0, captured: false };
    // No pointer capture yet: capturing on pointerdown retargets the
    // eventual click to the scroller, so plain clicks never reached
    // the item buttons. Capture lazily once movement proves a drag.
  };

  const onPointerMove = (event) => {
    const el = scroller.current;
    if (!el || !drag.current.active) return;
    const dx = event.clientX - drag.current.x;
    // Track the furthest displacement from the press point, not the sum
    // of per-event deltas: summing cumulative offsets makes even a
    // jittery click look like a drag and swallows the open.
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
    if (!drag.current.captured && drag.current.moved > 9) {
      el.setPointerCapture?.(event.pointerId);
      drag.current.captured = true;
    }
    if (drag.current.captured) {
      el.scrollLeft = drag.current.scroll - dx;
    }
  };

  const endDrag = (event) => {
    drag.current.active = false;
    if (drag.current.captured) {
      scroller.current?.releasePointerCapture?.(event.pointerId);
      drag.current.captured = false;
    }
  };

  const handleOpen = (project) => {
    if (drag.current.moved > 9) return;
    onOpen(project);
  };

  return (
    <div className="line-view">
      <div className="line-view__top">
        <Chips filter={filter} setFilter={setFilter} projects={projects} />
      </div>

      <div
        className="line__scroller"
        ref={scroller}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="line__track">
          <span className="line__wire" aria-hidden="true" />
          {projects.map((project, i) => (
            <button
              key={project.id}
              type="button"
              className="line__item"
              style={{
                "--drop": `${44 + ((i * 37) % 92)}px`,
                "--tilt": `${((i * 7) % 5) - 2}deg`,
                "--accent": project.accent,
              }}
              onClick={() => handleOpen(project)}
              aria-label={`Open ${project.title}`}
            >
              <span className="line__string" aria-hidden="true" />
              <span className="line__poster">
                <Poster project={project} eager={i < 4} />
              </span>
              <span className="line__caption">
                <span className="mono">№ {project.no} · {project.category}</span>
                <strong>{project.title}</strong>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="line-view__hud">
        <div className="line-view__title">
          <p className="mono">Drag to run the line</p>
          <h1>
            The <span>collection</span>
          </h1>
        </div>
        <div className="line-view__meta">
          <p className="mono">
            {String(projects.length).padStart(2, "0")} prints — tap to open
            <br />
            Drag sideways · scroll to run
          </p>
        </div>
      </div>
    </div>
  );
}

function WorkListView({ projects, onOpen, filter, setFilter }) {
  return (
    <section className="archive archive--work">
      <header className="archive__head">
        <p className="mono archive__kicker">The collection — {PROJECTS.length} prints</p>
        <h1 className="archive__title">
          All <em>work</em>
        </h1>
        <div className="archive__intro">
          <p>{PROFILE.statement}</p>
          <p className="mono">
            Filter by track
            <br />
            Every claim links to a repository
          </p>
        </div>
      </header>
      <Chips filter={filter} setFilter={setFilter} projects={projects} />
      <ProjectList projects={projects} onOpen={onOpen} />
      <div className="archive__foot mono">
        <span>{projects.length} shown</span>
        <span>{PROFILE.availability}</span>
      </div>
    </section>
  );
}

export default function WorkView({ view, onOpen }) {
  const [filter, setFilter] = useState("all");
  const projects = useMemo(
    () => (filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.tracks.includes(filter))),
    [filter],
  );

  if (view === "list") {
    return (
      <WorkListView projects={projects} onOpen={onOpen} filter={filter} setFilter={setFilter} />
    );
  }
  return (
    <LineView
      projects={projects}
      onOpen={onOpen}
      filter={filter}
      setFilter={setFilter}
    />
  );
}
