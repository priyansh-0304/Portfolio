import { useEffect, useRef } from "react";
import gsap from "gsap";
import Poster from "./Poster";
import { PROJECTS, projectIndex } from "../data/data";
import { useBodyLock } from "../lib/hooks";

export default function ProjectSheet({ project, onClose, onNavigate, reducedMotion }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  useBodyLock(true);

  const index = projectIndex(project.id);
  const next = PROJECTS[(index + 1) % PROJECTS.length];

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus({ preventScroll: true });
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return undefined;
    panel.scrollTop = 0;
    if (reducedMotion) return undefined;
    const ctx = gsap.context(() => {
      gsap.from(panel, { y: 56, opacity: 0, duration: 0.65, ease: "expo.out" });
      gsap.from(panel.querySelectorAll(".sheet__content > *, .sheet__aside"), {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.045,
        delay: 0.12,
        ease: "power3.out",
      });
    }, panel);
    return () => ctx.revert();
  }, [project.id, reducedMotion]);

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <button type="button" className="sheet__scrim" aria-label="Close project" onClick={onClose} tabIndex={-1} />
      <div className="sheet__panel" ref={panelRef}>
        <div className="sheet__bar">
          <span className="mono">
            Project {project.no} / {String(PROJECTS.length).padStart(2, "0")}
          </span>
          <div className="sheet__bar-actions">
            <button
              type="button"
              className="mono"
              onClick={() => onNavigate(PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length])}
            >
              ← Previous
            </button>
            <button type="button" className="mono" onClick={() => onNavigate(next)}>
              Next →
            </button>
            <button ref={closeRef} type="button" className="sheet__close mono" onClick={onClose}>
              Close ✕
            </button>
          </div>
        </div>

        <div className="sheet__body">
          <aside className="sheet__aside">
            <Poster project={project} eager />
            <p className="mono sheet__caption">
              Generated exhibition print — {project.category.toLowerCase()}, {project.year}
            </p>
          </aside>

          <div className="sheet__content">
            <p className="mono sheet__kicker">
              {project.category} · {project.period}
            </p>
            <h1 id="sheet-title">{project.title}</h1>
            <p className="sheet__sub">{project.sub}</p>
            <p className="sheet__desc">{project.long}</p>

            <div className="sheet__metrics">
              {project.metrics.map((metric) => (
                <div key={metric.label}>
                  <strong>{metric.value}</strong>
                  <span className="mono">{metric.label}</span>
                </div>
              ))}
            </div>

            {project.note && (
              <p className="sheet__note mono">
                <span>Note</span> {project.note}
              </p>
            )}

            <div className="sheet__section">
              <p className="mono sheet__section-title">What I built</p>
              <ul className="sheet__bullets">
                {project.bullets.map((bullet) => (
                  <li key={bullet.slice(0, 32)}>{bullet}</li>
                ))}
              </ul>
            </div>

            <div className="sheet__section">
              <p className="mono sheet__section-title">Stack</p>
              <ul className="tag-list">
                {project.stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="sheet__links">
              <a className="btn" href={project.links.github} target="_blank" rel="noreferrer">
                View the repository <span aria-hidden="true">↗</span>
              </a>
              {project.links.backend && (
                <a className="btn btn--ghost" href={project.links.backend} target="_blank" rel="noreferrer">
                  Backend repository <span aria-hidden="true">↗</span>
                </a>
              )}
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Back to the gallery
              </button>
            </div>

            <div className="sheet__next">
              <span className="mono">Next print</span>
              <button type="button" onClick={() => onNavigate(next)}>
                <span className="mono">
                  № {next.no} — {next.category}
                </span>
                <strong>{next.title}</strong>
                <span className="sheet__next-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
