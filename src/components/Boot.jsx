import { useEffect, useState } from "react";

export default function Boot({ ready, reducedMotion }) {
  const [phase, setPhase] = useState(() => {
    if (reducedMotion) return "done";
    try {
      if (sessionStorage.getItem("pa:booted")) return "done";
    } catch {
      // sessionStorage can be unavailable; show the reveal anyway.
    }
    return "show";
  });

  useEffect(() => {
    if (phase !== "show" || !ready) return undefined;
    try {
      sessionStorage.setItem("pa:booted", "1");
    } catch {
      // Ignore storage failures.
    }
    const timer = setTimeout(() => setPhase("leave"), 1000);
    return () => clearTimeout(timer);
  }, [phase, ready]);

  useEffect(() => {
    if (phase !== "leave") return undefined;
    const timer = setTimeout(() => setPhase("done"), 1000);
    return () => clearTimeout(timer);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div className={`boot ${phase === "leave" ? "is-leaving" : ""}`} aria-hidden="true">
      <div className="boot__top mono">
        <span>Priyansh Arora</span>
        <span>Portfolio — 2026</span>
      </div>
      <div className="boot__mid">
        <p className="mono boot__kicker">AI / ML Engineer</p>
        <p className="boot__name">
          <span>Priyansh</span>
          <em>Arora</em>
        </p>
        <div className="boot__rule">
          <span />
        </div>
      </div>
      <div className="boot__bottom mono">
        <span>Walking into the gallery</span>
        <span>13 prints</span>
      </div>
    </div>
  );
}
