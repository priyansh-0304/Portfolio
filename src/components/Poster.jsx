import { useMemo } from "react";
import { getPosterURL } from "../lib/artwork";

export default function Poster({ project, className = "", eager = false }) {
  const src = useMemo(() => getPosterURL(project), [project]);
  return (
    <div className={`poster ${className}`.trim()}>
      <img
        src={src}
        alt={`Exhibition poster for ${project.title} — ${project.sub}`}
        loading={eager ? "eager" : "lazy"}
        draggable="false"
      />
    </div>
  );
}
