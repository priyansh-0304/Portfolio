import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getGlowCanvas, getPlaqueCanvas, getPosterCanvas } from "../lib/artwork";

const RADIUS = 12.4;
const WALL_H = 7.2;
const POSTER_W = 2.78;
const POSTER_H = POSTER_W * (4 / 3);
const CENTER_Y = 3.55;
const POSTER_RADIUS = RADIUS - 0.62;

const WALL_STOPS = {
  dark: [
    [0, "#1b1a16"],
    [0.08, "#4a463d"],
    [0.22, "#8a8474"],
    [0.45, "#a39c89"],
    [0.62, "#a8a18e"],
    [0.82, "#6b665b"],
    [1, "#191813"],
  ],
  // Light room, after the reference: bright warm-white wall, ceiling and
  // floor stay dark.
  light: [
    [0, "#8f8978"],
    [0.08, "#d8d2c0"],
    [0.22, "#f4f1e6"],
    [0.45, "#faf7ef"],
    [0.62, "#f6f3e9"],
    [0.82, "#e7e1d0"],
    [1, "#a8a28f"],
  ],
};

const BASEBOARD = { dark: "#33312a", light: "#98917d" };
const GLOW_OPACITY = { dark: 0.36, light: 0.12 };

function wallTexture(mode) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  for (const [stop, color] of WALL_STOPS[mode]) g.addColorStop(stop, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  // faint vertical seams so the curve reads as a built wall
  for (let x = 0; x < 1024; x += 32) {
    ctx.fillStyle = mode === "light" ? "rgba(60,54,40,.06)" : "rgba(20,19,15,.035)";
    ctx.fillRect(x, 0, 1, 512);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function floorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(256, 256, 10, 256, 256, 256);
  g.addColorStop(0, "#1d1c18");
  g.addColorStop(0.55, "#141310");
  g.addColorStop(1, "#070706");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function GalleryRoom({ projects, onOpen, onFocus, onError, reducedMotion, controlsRef, theme, initialIndex = 0 }) {
  const mountRef = useRef(null);
  const initialIndexRef = useRef(initialIndex);
  const callbacks = useRef({ onOpen, onFocus, onError });
  const themeApiRef = useRef(null);
  // The scene is built once; later toggles restyle it through themeApiRef
  // instead of rebuilding (which would reset the walk position).
  const initialTheme = useRef(theme === "light" ? "light" : "dark");

  useEffect(() => {
    callbacks.current = { onOpen, onFocus, onError };
  }, [onOpen, onFocus, onError]);

  useEffect(() => {
    themeApiRef.current?.(theme);
  }, [theme]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080807");

    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 60);
    camera.position.set(0, CENTER_Y + 0.06, 0.001);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      callbacks.current.onError?.();
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.className = "room__canvas";
    const onContextLost = () => callbacks.current.onError?.();
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    // ── room shell ────────────────────────────────────────────
    const themeState = {
      mode: initialTheme.current,
      baseboardTarget: new THREE.Color(BASEBOARD[initialTheme.current]),
      glowTarget: GLOW_OPACITY[initialTheme.current],
    };
    const wallMaps = {};
    const wallMapFor = (mode) => {
      if (!wallMaps[mode]) wallMaps[mode] = track(wallTexture(mode));
      return wallMaps[mode];
    };
    const wallMaterial = track(
      new THREE.MeshBasicMaterial({
        map: wallMapFor(themeState.mode),
        side: THREE.BackSide,
        toneMapped: false,
      }),
    );
    const wall = new THREE.Mesh(
      track(new THREE.CylinderGeometry(RADIUS, RADIUS, WALL_H, 96, 1, true)),
      wallMaterial,
    );
    wall.position.y = WALL_H / 2;
    scene.add(wall);

    const floorMap = track(floorTexture());
    const floor = new THREE.Mesh(
      track(new THREE.CircleGeometry(RADIUS + 0.4, 96)),
      track(new THREE.MeshBasicMaterial({ map: floorMap, toneMapped: false })),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    scene.add(floor);

    const ceiling = new THREE.Mesh(
      track(new THREE.CircleGeometry(RADIUS + 0.4, 96)),
      track(new THREE.MeshBasicMaterial({ color: "#070706" })),
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = WALL_H;
    scene.add(ceiling);

    const baseboardMaterial = track(
      new THREE.MeshBasicMaterial({ color: BASEBOARD[themeState.mode] }),
    );
    const baseboard = new THREE.Mesh(
      track(new THREE.TorusGeometry(RADIUS - 0.015, 0.045, 6, 96)),
      baseboardMaterial,
    );

    // Swap the wall map for the target theme and let the loop ease the
    // tint back to white, so the room crossfades instead of cutting.
    // Tint is scaled by the maps' relative brightness to keep continuity
    // even if the toggle is flipped mid-transition.
    themeApiRef.current = (next) => {
      const mode = next === "light" ? "light" : "dark";
      if (mode === themeState.mode) return;
      themeState.mode = mode;
      wallMaterial.map = wallMapFor(mode);
      wallMaterial.color.multiplyScalar(mode === "light" ? 0.68 : 1.47);
      wallMaterial.needsUpdate = true;
      themeState.baseboardTarget.set(BASEBOARD[mode]);
      themeState.glowTarget = GLOW_OPACITY[mode];
    };
    baseboard.rotation.x = Math.PI / 2;
    baseboard.position.y = 0.05;
    scene.add(baseboard);

    // ── the hanging show ─────────────────────────────────────
    const rig = new THREE.Group();
    scene.add(rig);

    const glowMap = track(new THREE.CanvasTexture(getGlowCanvas()));
    const glowGeometry = track(new THREE.PlaneGeometry(POSTER_W * 2.5, POSTER_H * 1.8));
    const frameGeometry = track(new THREE.BoxGeometry(POSTER_W + 0.24, POSTER_H + 0.24, 0.12));
    const printGeometry = track(new THREE.PlaneGeometry(POSTER_W, POSTER_H));
    const plaqueGeometry = track(new THREE.PlaneGeometry(2.34, 0.55));

    const posters = [];
    const glowMaterials = [];

    projects.forEach((project, i) => {
      // Mirrored layout: print i sits at -i*step, so numbers increase
      // left-to-right on screen (next print is on the right).
      const angle = -(i / projects.length) * Math.PI * 2;
      const group = new THREE.Group();
      group.position.set(Math.sin(angle) * POSTER_RADIUS, CENTER_Y, Math.cos(angle) * POSTER_RADIUS);
      group.rotation.y = angle + Math.PI;
      group.userData = { index: i, project, targetScale: 1, scale: 1 };

      const glow = new THREE.Mesh(
        glowGeometry,
        track(
          new THREE.MeshBasicMaterial({
            map: glowMap,
            transparent: true,
            opacity: themeState.glowTarget,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            toneMapped: false,
          }),
        ),
      );
      glowMaterials.push(glow.material);
      glow.position.set(0, 0.35, -0.22);
      group.add(glow);

      const frame = new THREE.Mesh(
        frameGeometry,
        track(new THREE.MeshBasicMaterial({ color: "#0e0d0b" })),
      );
      frame.position.z = -0.075;
      group.add(frame);

      const printMap = track(new THREE.CanvasTexture(getPosterCanvas(project)));
      printMap.colorSpace = THREE.SRGBColorSpace;
      printMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const print = new THREE.Mesh(
        printGeometry,
        track(new THREE.MeshBasicMaterial({ map: printMap, toneMapped: false })),
      );
      print.position.z = 0.012;
      print.userData.project = project;
      group.userData.printMat = print.material;
      group.add(print);
      posters.push(print);

      const plaqueMap = track(new THREE.CanvasTexture(getPlaqueCanvas(project)));
      plaqueMap.colorSpace = THREE.SRGBColorSpace;
      plaqueMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const plaque = new THREE.Mesh(
        plaqueGeometry,
        track(
          new THREE.MeshBasicMaterial({
            map: plaqueMap,
            toneMapped: false,
            transparent: true,
          }),
        ),
      );
      plaque.position.set(0, -POSTER_H / 2 - 0.46, 0.04);
      group.add(plaque);
      group.userData.plaque = plaque;

      rig.add(group);
    });

    // ── camera / interaction state ───────────────────────────
    const step = (Math.PI * 2) / projects.length;
    const startIndex = Math.min(Math.max(initialIndexRef.current || 0, 0), projects.length - 1);
    let targetRotation = startIndex * step;
    let rotation = startIndex * step;
    let focus = startIndex;
    let dragging = false;
    let lastX = 0;
    let downX = 0;
    let downY = 0;
    let moved = 0;
    const pointer = { x: 0, y: 0 };
    const ndc = new THREE.Vector2(2, 2);
    const raycaster = new THREE.Raycaster();
    let hovered = null;
    let lastTime = performance.now();
    let frame = 0;
    let activePointerId = null;
    let wheelSnapTimer = 0;

    const wrap = (n) => ((n % projects.length) + projects.length) % projects.length;

    const updateFocus = (next) => {
      if (next === focus) return;
      focus = next;
      callbacks.current.onFocus?.(next);
    };

    const setCursor = (value) => {
      renderer.domElement.style.cursor = value;
    };

    const readPointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      ndc.set(pointer.x, -pointer.y);
    };

    const onPointerDown = (event) => {
      if (dragging) return;
      clearTimeout(wheelSnapTimer);
      readPointer(event);
      dragging = true;
      activePointerId = event.pointerId;
      moved = 0;
      lastX = event.clientX;
      downX = event.clientX;
      downY = event.clientY;
      renderer.domElement.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event) => {
      readPointer(event);

      if (!dragging || (event.pointerType !== "mouse" && event.pointerId !== activePointerId)) return;
      const dx = event.clientX - lastX;
      lastX = event.clientX;
      moved += Math.abs(dx) + Math.abs(event.movementY || 0) * 0.2;
      // Content follows the finger: dragging right slides the prints
      // right (previous print enters), dragging left slides them left.
      targetRotation -= dx * 0.0024;
    };

    const onPointerUp = (event) => {
      if (!dragging || (event.pointerType !== "mouse" && event.pointerId !== activePointerId)) return;
      dragging = false;
      activePointerId = null;
      renderer.domElement.releasePointerCapture?.(event.pointerId);
      // Settle centred on the nearest print instead of stopping
      // wherever the finger lifted.
      targetRotation = Math.round(targetRotation / step) * step;
      const dist = Math.hypot(event.clientX - downX, event.clientY - downY);
      if (dist > 7 || moved > 12) return;

      // Taps landing on the HUD title block must not open the poster
      // behind it (the HUD overlay is pointer-transparent there).
      const titleBlock = mount
        .closest(".room-wrap")
        ?.querySelector(".room__title-block");
      if (titleBlock) {
        const rect = titleBlock.getBoundingClientRect();
        if (
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
        ) {
          return;
        }
      }

      readPointer(event);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(posters, false)[0];
      if (hit) callbacks.current.onOpen?.(hit.object.userData.project);
    };

    const onPointerLeave = () => {
      dragging = false;
      setCursor("grab");
    };

    const onWheel = (event) => {
      // Window-level listener (see below): accept scrolls anywhere on the
      // gallery surface, but never steal scrolling from overlays that have
      // their own scroll regions.
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest(".sheet, .palette, .mobile-menu, .help")) return;
      const inChrome = target.closest(".chrome");
      if (!target.closest(".room-wrap") && !inChrome) return;
      if (inChrome && target.closest("button, a")) return;
      // Short viewports scroll natively (see the max-height CSS);
      // don't hijack the wheel there.
      if (window.matchMedia("(max-height: 560px)").matches) return;
      event.preventDefault();
      // Content follows the input (unified gesture model): rightward
      // swipe/drag and wheel-down all slide the prints right to the
      // previous print; leftward/wheel-up advance. macOS trackpads
      // (incl. Brave, natural scrolling) report sideways swipes with
      // the opposite deltaX sign to finger motion, and vertical deltas
      // are inverted to match — positive travel in any form steps back.
      const delta = event.deltaX !== 0 ? event.deltaX : -event.deltaY;
      if (!delta) return;
      const unit = event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? 400 : 1;
      targetRotation += delta * unit * 0.0011;
      // Snap to the nearest print once wheel momentum settles.
      clearTimeout(wheelSnapTimer);
      wheelSnapTimer = setTimeout(() => {
        targetRotation = Math.round(targetRotation / step) * step;
      }, 180);
    };

    const onKeyDown = (event) => {
      // Window-level: gallery keys work without hunting for room focus
      // (MacBook Home/End are Fn+arrows and easy to lose). Typing in
      // inputs and overlay scroll regions are never hijacked. Enter
      // stays scoped to the focused room so focused buttons keep
      // their native activation.
      const target = event.target;
      if (target instanceof Element) {
        if (target.closest(".sheet, .palette, .mobile-menu")) return;
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable) return;
      }
      const jumpTo = (dest) => {
        targetRotation = Math.round(targetRotation / step) * step;
        const currentIdx = wrap(Math.round(targetRotation / step));
        let deltaSteps = wrap(dest - currentIdx);
        if (deltaSteps > projects.length / 2) deltaSteps -= projects.length;
        targetRotation += deltaSteps * step;
      };
      const fnHeld =
        typeof event.getModifierState === "function" && event.getModifierState("Fn");
      if (
        event.key === "Home" ||
        (fnHeld && event.key === "ArrowLeft") ||
        ((event.ctrlKey || event.metaKey) && event.key === "ArrowLeft")
      ) {
        event.preventDefault();
        jumpTo(0);
      } else if (
        event.key === "End" ||
        (fnHeld && event.key === "ArrowRight") ||
        ((event.ctrlKey || event.metaKey) && event.key === "ArrowRight")
      ) {
        event.preventDefault();
        jumpTo(projects.length - 1);
      } else if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        targetRotation += step;
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        targetRotation -= step;
      } else if (event.key === "Enter" && document.activeElement === mount) {
        const project = projects[wrap(focus)];
        if (project) callbacks.current.onOpen?.(project);
      }
    };

    if (controlsRef) {
      controlsRef.current = {
        step: (direction) => {
          targetRotation -= direction * step;
        },
        goTo: (index) => {
          targetRotation = Math.round(targetRotation / step) * step;
          const current = wrap(Math.round(targetRotation / step));
          const delta = wrap(index - current);
          const shortest = delta > projects.length / 2 ? delta - projects.length : delta;
          targetRotation += shortest * step;
        },
      };
    }

    const canvas = renderer.domElement;
    setCursor("grab");
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerLeave);
    canvas.addEventListener("pointerleave", onPointerLeave);
    // Wheel on window, not the canvas: horizontal scrolls aimed at the
    // HUD or header chrome missed the canvas listener entirely in some
    // browsers, which read as "left/right scrolling does nothing".
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    // Stop horizontal overscroll gestures being claimed as browser
    // back/forward navigation instead of reaching the page.
    const previousOverscrollX = document.body.style.overscrollBehaviorX;
    document.body.style.overscrollBehaviorX = "none";

    // ── resize ────────────────────────────────────────────────
    const resize = () => {
      const { width, height } = mount.getBoundingClientRect();
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.fov = width < 720 ? 80 : 46;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    // ── loop ──────────────────────────────────────────────────
    const loop = (time) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      const lambda = reducedMotion ? 40 : 6.2;
      rotation = THREE.MathUtils.damp(rotation, targetRotation, lambda, dt);
      rig.rotation.y = rotation;

      const px = reducedMotion ? 0 : pointer.x;
      const py = reducedMotion ? 0 : pointer.y;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, px * 0.2, 4, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, CENTER_Y + 0.06 - py * 0.12, 4, dt);
      camera.lookAt(0, CENTER_Y - 0.02, 10);

      // Ease the room between its dark and light dressing.
      const themeLambda = reducedMotion ? 60 : 3.4;
      wallMaterial.color.r = THREE.MathUtils.damp(wallMaterial.color.r, 1, themeLambda, dt);
      wallMaterial.color.g = THREE.MathUtils.damp(wallMaterial.color.g, 1, themeLambda, dt);
      wallMaterial.color.b = THREE.MathUtils.damp(wallMaterial.color.b, 1, themeLambda, dt);
      baseboardMaterial.color.r = THREE.MathUtils.damp(baseboardMaterial.color.r, themeState.baseboardTarget.r, themeLambda, dt);
      baseboardMaterial.color.g = THREE.MathUtils.damp(baseboardMaterial.color.g, themeState.baseboardTarget.g, themeLambda, dt);
      baseboardMaterial.color.b = THREE.MathUtils.damp(baseboardMaterial.color.b, themeState.baseboardTarget.b, themeLambda, dt);
      for (const glowMaterial of glowMaterials) {
        glowMaterial.opacity = THREE.MathUtils.damp(glowMaterial.opacity, themeState.glowTarget, themeLambda, dt);
      }

      updateFocus(wrap(Math.round(rotation / step)));

      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(posters, false)[0];
      const nextHovered = hit ? hit.object : null;
      if (nextHovered !== hovered) {
        hovered = nextHovered;
        setCursor(hovered ? "pointer" : "grab");
      }

      const centredIndex = wrap(Math.round(rotation / step));
      rig.children.forEach((group) => {
        const isHovered = hovered && group.userData.project.id === hovered.userData.project.id;
        const isCentered = centredIndex === group.userData.index;
        // The centred (or hovered) print is the protagonist; neighbours
        // sit slightly smaller and dimmer so focus reads instantly.
        const emphasised = isHovered || isCentered;
        const target = emphasised ? 1.045 : 0.94;
        group.userData.scale = THREE.MathUtils.damp(group.userData.scale, target, 8, dt);
        group.scale.setScalar(group.userData.scale);
        const printMat = group.userData.printMat;
        if (printMat) {
          const shade = THREE.MathUtils.damp(printMat.color.r, emphasised ? 1 : 0.78, 8, dt);
          printMat.color.setRGB(shade, shade, shade);
        }

        // Plaques behave like gallery labels lit by the closest spot: the
        // centred print keeps its label, neighbouring walls fade out.
        const worldAngle = rotation - group.userData.index * step;
        const delta = Math.atan2(Math.sin(worldAngle), Math.cos(worldAngle));
        const visibility = THREE.MathUtils.clamp((0.44 - Math.abs(delta)) / 0.32, 0, 1);
        if (group.userData.plaque) {
          group.userData.plaque.material.opacity = visibility * visibility;
        }
      });

      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(wheelSnapTimer);
      if (controlsRef) controlsRef.current = null;
      if (themeApiRef.current) themeApiRef.current = null;
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerLeave);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("wheel", onWheel);
      document.body.style.overscrollBehaviorX = previousOverscrollX;
      window.removeEventListener("keydown", onKeyDown);
      disposables.forEach((item) => item?.dispose?.());
      renderer.dispose();
      if (canvas.parentNode === mount) mount.removeChild(canvas);
    };
  }, [projects, reducedMotion, controlsRef]);

  return (
    <div
      className="room"
      ref={mountRef}
      tabIndex={0}
      role="group"
      aria-label="Gallery of selected projects. Drag, scroll, or use arrow keys to walk around. Press Enter to open the centred project."
    />
  );
}
