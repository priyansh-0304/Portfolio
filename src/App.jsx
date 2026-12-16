import { useCallback, useEffect, useRef, useState } from "react";
import Boot from "./components/Boot";
import Footer from "./components/Footer";
import Header from "./components/Header";
import ProjectSheet from "./components/ProjectSheet";
import SearchPalette from "./components/SearchPalette";
import ContactView from "./views/ContactView";
import IndexView from "./views/IndexView";
import InfoView from "./views/InfoView";
import WorkView from "./views/WorkView";
import { projectById } from "./data/data";
import { useHashRoute, usePersistedState, usePostersReady, useReducedMotion, useSurfaceTheme } from "./lib/hooks";

const TITLES = {
  index: "Priyansh Arora — Selected Work",
  work: "The Collection — Priyansh Arora",
  info: "Info — Priyansh Arora",
  contact: "Contact — Priyansh Arora",
};

// Route changes should land at the top immediately; the global smooth-scroll
// behaviour is only meant for in-page anchors.
function jumpToTop() {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  root.style.scrollBehavior = previous;
}

export default function App() {
  const [route, navigate] = useHashRoute();
  const [theme, setTheme] = usePersistedState(
    "pa:theme",
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  );
  const [view, setView] = usePersistedState("pa:view", "gallery");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [minTimePassed, setMinTimePassed] = useState(false);
  const postersReady = usePostersReady();
  const reducedMotion = useReducedMotion();
  const lastPath = useRef("/");

  const baseName = route.name === "project" ? "index" : route.name;
  const effectiveView =
    baseName === "work" ? (view === "list" ? "list" : "line") : view === "list" ? "list" : "gallery";
  const surface =
    baseName === "index" && effectiveView === "gallery"
      ? "room"
      : baseName === "work" && effectiveView === "line"
        ? "room"
        : "paper";

  useSurfaceTheme(surface);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimePassed(true), 700);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (route.name !== "project") lastPath.current = route.path;
  }, [route]);

  // Reset scroll between pages, but keep the reader's place when a project
  // sheet closes back onto the gallery or list it was opened from.
  const previousPath = useRef(route.path);
  useEffect(() => {
    const from = previousPath.current;
    previousPath.current = route.path;
    if (route.name === "project") return;
    if (from.startsWith("/p/")) return;
    jumpToTop();
  }, [route]);

  useEffect(() => {
    jumpToTop();
  }, [effectiveView]);

  const activeProject = route.name === "project" ? projectById(route.id) : null;

  useEffect(() => {
    const name = route.name === "project" ? "index" : route.name;
    document.title = activeProject ? `${activeProject.title} — Priyansh Arora` : TITLES[name];
  }, [route.name, activeProject]);

  const openProject = useCallback(
    (project) => {
      navigate(`/p/${project.id}`);
    },
    [navigate],
  );

  const closeProject = useCallback(() => {
    navigate(lastPath.current || "/");
  }, [navigate]);

  useEffect(() => {
    const onKey = (event) => {
      const meta = event.metaKey || event.ctrlKey;
      if (meta && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      } else if (event.key === "/" && !meta) {
        const tag = document.activeElement?.tagName;
        const typing = tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable;
        if (!typing) {
          event.preventDefault();
          setPaletteOpen(true);
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const ready = postersReady && minTimePassed;
  const showFooter = surface === "paper" && ["index", "work", "info"].includes(baseName);
  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  return (
    <div className={`app surface--${surface}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Boot ready={ready} reducedMotion={reducedMotion} />

      <Header
        route={route}
        navigate={navigate}
        view={effectiveView}
        setView={setView}
        theme={theme}
        toggleTheme={toggleTheme}
        onSearch={() => setPaletteOpen(true)}
        surface={surface}
      />

      <main id="main">
        {!ready ? null : baseName === "work" ? (
          <WorkView view={effectiveView} onOpen={openProject} />
        ) : baseName === "info" ? (
          <InfoView navigate={navigate} />
        ) : baseName === "contact" ? (
          <ContactView />
        ) : (
          <IndexView
            view={effectiveView}
            onOpen={openProject}
            navigate={navigate}
            setView={setView}
            reducedMotion={reducedMotion}
            theme={theme}
          />
        )}
      </main>

      {ready && showFooter && <Footer navigate={navigate} />}

      {paletteOpen && (
        <SearchPalette
          onClose={() => setPaletteOpen(false)}
          onOpenProject={openProject}
          navigate={navigate}
        />
      )}

      {activeProject && (
        <ProjectSheet
          project={activeProject}
          onClose={closeProject}
          onNavigate={(project) => navigate(`/p/${project.id}`)}
          reducedMotion={reducedMotion}
        />
      )}
    </div>
  );
}
