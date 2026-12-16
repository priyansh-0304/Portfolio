import Poster from "./Poster";

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export default function ProjectList({ projects, onOpen, currentId }) {
  return (
    <ol className="rows">
      {projects.map((project) => (
        <li key={project.id}>
          <a
            className={project.id === currentId ? "row is-active" : "row"}
            aria-current={project.id === currentId ? "true" : undefined}
            href={`#/p/${project.id}`}
            onClick={(event) => {
              event.preventDefault();
              onOpen(project);
            }}
          >
            <span className="row__no mono">№ {project.no}</span>
            <div className="row__thumb">
              <Poster project={project} />
            </div>
            <div className="row__body">
              <h2 className="row__title">{project.title}</h2>
              <p className="row__sub">{project.sub}</p>
            </div>
            <div className="row__meta">
              <span className="mono">{project.category}</span>
              <span className="mono">{project.period}</span>
            </div>
            <span className="row__arrow">
              <Arrow />
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}
