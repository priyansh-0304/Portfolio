import { useCallback, useEffect, useState } from "react";
import { waitForArtworkFonts } from "./artwork";

const isBrowser = typeof window !== "undefined";

export function usePersistedState(key, initial) {
  const [value, setValue] = useState(() => {
    if (!isBrowser) return initial;
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable in private modes; state still works.
    }
  }, [key, value]);

  return [value, setValue];
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    isBrowser ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function parseHash() {
  const raw = (window.location.hash || "#/").replace(/^#/, "");
  const path = raw.split("?")[0] || "/";
  if (path.startsWith("/p/")) {
    return { name: "project", id: decodeURIComponent(path.slice(3)), path };
  }
  if (path === "/work") return { name: "work", path: "/work" };
  if (path === "/info") return { name: "info", path: "/info" };
  if (path === "/contact") return { name: "contact", path: "/contact" };
  return { name: "index", path: "/" };
}

export function useHashRoute() {
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = useCallback((path) => {
    const next = path.startsWith("#") ? path : `#${path}`;
    if (window.location.hash === next) {
      setRoute(parseHash());
      return;
    }
    window.location.hash = next;
  }, []);

  return [route, navigate];
}

export function useBodyLock(active) {
  useEffect(() => {
    if (!active) return undefined;
    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
    };
  }, [active]);
}

export function usePostersReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const timeout = new Promise((resolve) => {
      setTimeout(resolve, 2600);
    });
    Promise.race([waitForArtworkFonts(), timeout]).then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}

export function useSurfaceTheme(surface) {
  useEffect(() => {
    document.documentElement.dataset.surface = surface;
  }, [surface]);
}
