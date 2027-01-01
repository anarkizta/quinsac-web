"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import NextImage from "next/image";

/** Fotogramas por secuencia: frame_001.webp … frame_096.webp */
const FRAME_COUNT = 96;
/** Scrub completo de ensamble (001..096): 0 → 0.46 del scroll. */
const ENSAMBLE_END = 0.46;
/** Punto único del relevo (0.46 → 0.54) que dispara el cambio de lado. */
const RELEVO_SPLIT = 0.5;
/** Fin de la ventana de relevo (0.54); después arranca el scrub de operación. */
const RELEVO_END = 0.54;
/** Fotograma fijo usado cuando el usuario prefiere movimiento reducido. */
const STATIC_FRAME_INDEX = 47;
/** Ráfaga inicial obligatoria: frame 0 + primeros 14 fotogramas de ensamble. */
const INITIAL_BURST_COUNT = 15;
/** Fotogramas de operación listos antes de llegar al relevo. */
const RELEVO_PREROLL_COUNT = 6;
/** Límite de descargas simultáneas para no saturar red ni hilo principal. */
const MAX_CONCURRENT_LOADS = 6;
/** Constante de suavizado del scrub (ms): menor = respuesta más inmediata. */
const SCRUB_TIME_CONSTANT_MS = 80;
/** Umbral de asentamiento para detener el rAF con una parada limpia. */
const SCRUB_SETTLE_EPSILON = 0.00035;
/** Margen de encaje del cuadro para que la micro cámara nunca recorte el dron. */
const SAFE_CONTAIN = 0.94;
/** Proporción nativa de los fotogramas (1440×810 / 960×540). */
const FRAME_ASPECT = 1440 / 810;
/** Decodificación explícita escalonada para evitar tirones al iniciar el scroll. */
const MAX_CONCURRENT_DECODES = 2;
const DECODE_STAGGER_MS = 12;

const SEQUENCES = ["ensamble", "operacion"] as const;
type SequenceId = (typeof SEQUENCES)[number];
type Phase = "ensamble" | "relevo" | "operacion" | "estatico";
type FrameVariant = "hd" | "sm";

interface StageCallout {
  id: string;
  code: string;
  title: string;
  detail: string;
}

/**
 * Callouts por etapa sobre el visor. Reutilizan el copy ya publicado en la
 * columna editorial y se activan por rango de progreso sin estado de React.
 */
const STAGE_CALLOUTS: readonly StageCallout[] = [
  {
    id: "ensamble-planificacion",
    code: "01 · Ensamble",
    title: "Planificación",
    detail:
      "Lectura de planos, coordinación de especialidades y plan de intervención antes de movilizar recursos.",
  },
  {
    id: "ensamble-montaje",
    code: "01 · Ensamble",
    title: "Montaje",
    detail:
      "Montaje mecánico, eléctrico e instrumentación con control de calidad en cada interfaz.",
  },
  {
    id: "ensamble-puesta-en-marcha",
    code: "01 · Ensamble",
    title: "Puesta en marcha",
    detail:
      "Certificación y acompañamiento para sostener la operación en el tiempo.",
  },
  {
    id: "relevo",
    code: "Relevo",
    title: "Ensamble → Operación",
    detail: "Secuencia · Ensamble 001–096 → Relevo → Operación 001–096.",
  },
  {
    id: "operacion-preparacion",
    code: "02 · Operación",
    title: "Preparación",
    detail:
      "Lectura de planos, coordinación de especialidades y plan de intervención antes de movilizar recursos.",
  },
  {
    id: "operacion-ejecucion",
    code: "02 · Operación",
    title: "Ejecución",
    detail:
      "Montaje mecánico, eléctrico e instrumentación con control de calidad en cada interfaz.",
  },
  {
    id: "operacion-continuidad",
    code: "02 · Operación",
    title: "Continuidad",
    detail:
      "Puesta en marcha, certificación y acompañamiento para sostener la operación en el tiempo.",
  },
];

interface SequenceStore {
  frames: Array<HTMLImageElement | null>;
  unavailable: boolean;
}

interface StageTransition {
  fromSequence: SequenceId;
  fromIndex: number;
  toSequence: SequenceId;
  toIndex: number;
  /** Avance del relevo (0 → 1, con easing): desplazamiento horizontal sin solape. */
  mix: number;
}

interface StageSample {
  phase: Phase;
  /** Secuencia activa en este punto del scroll (foco de precarga). */
  sequence: SequenceId;
  /** Índice 0..95 dentro de la secuencia activa (entero redondeado para HUD/foco). */
  index: number;
  /** Índice continuo 0..95 usado para el frame-blending del scrub. */
  floatIndex: number;
  /** Avance mostrado por el indicador (0 → 1). */
  sequenceProgress: number;
}

interface CameraMotion {
  zoom: number;
  panX: number;
  panY: number;
}

interface PreloadTask {
  sequence: SequenceId;
  index: number;
  /** Orden original de encolado para desempatar prioridades. */
  order: number;
}

interface DecodeTask {
  image: HTMLImageElement;
  settle: (loaded: boolean) => void;
}

const MONO_FONT =
  "var(--font-jetbrains-mono), 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const CANVAS_MONO_FONT =
  "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const monoStyle: CSSProperties = { fontFamily: MONO_FONT };

const frameFile = (
  sequence: SequenceId,
  index: number,
  variant: FrameVariant = "hd"
) => {
  const file = `frame_${String(index + 1).padStart(3, "0")}.webp`;
  return variant === "sm"
    ? `/frames/${sequence}/sm/${file}`
    : `/frames/${sequence}/${file}`;
};

const padIndex = (value: number) => String(value).padStart(3, "0");

/** Devuelve el callout activo (0..6) según el progreso y el lado real del visor. */
function calloutIndexFor(progress: number, side: "ensamble" | "operacion"): number {
  const p = clamp(progress, 0, 1);
  if (p < ENSAMBLE_END) {
    return Math.min(2, Math.floor(p / (ENSAMBLE_END / 3)));
  }
  if (p < RELEVO_END) {
    // El callout de relevo vive solo en el lado de ensamble; al cruzar de lado
    // aparece el primer callout de operación con título y texto propios.
    return side === "operacion" ? 4 : 3;
  }
  const operationSpan = 1 - RELEVO_END;
  return 4 + Math.min(2, Math.floor((p - RELEVO_END) / (operationSpan / 3)));
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Curva del relevo: salida rápida y asentamiento limpio, tipo navegación. */
const easeOutCubic = (value: number) => 1 - Math.pow(1 - value, 3);

/** Damping exponencial independiente de los FPS (lerp estable). */
function dampProgress(
  current: number,
  target: number,
  deltaMs: number,
  timeConstantMs: number
) {
  if (deltaMs <= 0) return current;
  const factor = 1 - Math.exp(-deltaMs / timeConstantMs);
  return current + (target - current) * factor;
}

const CAMERA_NEUTRAL: CameraMotion = { zoom: 1, panX: 0, panY: 0 };

/**
 * Micro cámara muy contenida: dos ciclos lentos de zoom (1 → 1,012) y un paneo
 * mínimo. El encaje deja margen para que el cuadro completo nunca se recorte.
 */
function cameraFor(progress: number, reducedMotion: boolean): CameraMotion {
  if (reducedMotion) return CAMERA_NEUTRAL;

  const p = clamp(progress, 0, 1);
  return {
    zoom: 1.006 + 0.006 * Math.sin(p * Math.PI * 4),
    panX: Math.sin(p * Math.PI * 2) * 2.2,
    panY: Math.cos(p * Math.PI * 2) * 1.4,
  };
}

function createStore(): Record<SequenceId, SequenceStore> {
  return {
    ensamble: {
      frames: Array<HTMLImageElement | null>(FRAME_COUNT).fill(null),
      unavailable: false,
    },
    operacion: {
      frames: Array<HTMLImageElement | null>(FRAME_COUNT).fill(null),
      unavailable: false,
    },
  };
}

/**
 * Traduce el progreso de scroll a una etapa visual:
 * 1. Ensamble (001..096) con su propio avance continuo.
 * 2. Relevo 0.46 → 0.54: el fotograma queda fijo en el borde de cada secuencia;
 *    el cambio de lado se anima aparte en un tiempo corto y fijo.
 * 3. Operación (001..096) con su propio avance continuo.
 */
function sampleStage(
  progress: number,
  reducedMotion: boolean,
  relevoSide: SequenceId = "ensamble"
): StageSample {
  if (reducedMotion) {
    return {
      phase: "estatico",
      sequence: "ensamble",
      index: STATIC_FRAME_INDEX,
      floatIndex: STATIC_FRAME_INDEX,
      sequenceProgress: 0,
    };
  }

  const p = clamp(progress, 0, 1);

  if (p <= ENSAMBLE_END) {
    const sequenceProgress = clamp(p / ENSAMBLE_END, 0, 1);
    const floatIndex = sequenceProgress * (FRAME_COUNT - 1);
    return {
      phase: "ensamble",
      sequence: "ensamble",
      index: Math.round(floatIndex),
      floatIndex,
      sequenceProgress,
    };
  }

  if (p < RELEVO_END) {
    const operationSide = relevoSide === "operacion";
    const floatIndex = operationSide ? 0 : FRAME_COUNT - 1;
    return {
      phase: "relevo",
      sequence: relevoSide,
      index: floatIndex,
      floatIndex,
      sequenceProgress: operationSide ? 0 : 1,
    };
  }

  const sequenceProgress = clamp((p - RELEVO_END) / (1 - RELEVO_END), 0, 1);
  const floatIndex = sequenceProgress * (FRAME_COUNT - 1);
  return {
    phase: "operacion",
    sequence: "operacion",
    index: Math.round(floatIndex),
    floatIndex,
    sequenceProgress,
  };
}

/** Usa el fotograma pedido o, si aún no llega, el más cercano ya precargado. */
function resolveFrame(
  store: Record<SequenceId, SequenceStore>,
  sequence: SequenceId,
  index: number
): HTMLImageElement | null {
  const sequenceStore = store[sequence];
  if (sequenceStore.unavailable) return null;
  if (sequenceStore.frames[index]) return sequenceStore.frames[index];

  for (let offset = 1; offset < FRAME_COUNT; offset += 1) {
    const before = index - offset;
    if (before >= 0 && sequenceStore.frames[before]) {
      return sequenceStore.frames[before];
    }
    const after = index + offset;
    if (after < FRAME_COUNT && sequenceStore.frames[after]) {
      return sequenceStore.frames[after];
    }
  }

  return null;
}

interface CanvasPalette {
  backdrop: string;
  glow: string;
  glowMid: string;
  glowFade: string;
  grid: string;
  accent: string;
  text: string;
  muted: string;
}

const FALLBACK_CANVAS_PALETTE: CanvasPalette = {
  backdrop: "#12161A",
  glow: "rgba(30, 92, 55, 0.42)",
  glowMid: "rgba(30, 92, 55, 0.14)",
  glowFade: "rgba(30, 92, 55, 0)",
  grid: "rgba(255, 255, 255, 0.08)",
  accent: "#82DF26",
  text: "#E8EDF0",
  muted: "rgba(232, 237, 240, 0.62)",
};

/** Lee la paleta activa del canvas desde los tokens CSS del tema vigente. */
function readCanvasPalette(): CanvasPalette {
  const styles = window.getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) =>
    styles.getPropertyValue(name).trim() || fallback;

  return {
    backdrop: read("--canvas-backdrop", FALLBACK_CANVAS_PALETTE.backdrop),
    glow: read("--canvas-glow", FALLBACK_CANVAS_PALETTE.glow),
    glowMid: read("--canvas-glow-mid", FALLBACK_CANVAS_PALETTE.glowMid),
    glowFade: read("--glow-transparent", FALLBACK_CANVAS_PALETTE.glowFade),
    grid: read("--canvas-grid", FALLBACK_CANVAS_PALETTE.grid),
    accent: read("--accent-lime", FALLBACK_CANVAS_PALETTE.accent),
    text: read("--canvas-text", FALLBACK_CANVAS_PALETTE.text),
    muted: read("--canvas-muted", FALLBACK_CANVAS_PALETTE.muted),
  };
}

function paintBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: CanvasPalette = FALLBACK_CANVAS_PALETTE
) {
  ctx.globalAlpha = 1;
  ctx.fillStyle = palette.backdrop;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Scrub nítido: devuelve el fotograma entero más cercano al playhead en lugar
 * de superponer dos frames consecutivos. Así se evita la doble exposición
 * durante el scroll; el cross-dissolve se conserva solo en la fase de relevo.
 * Si el frame exacto aún no está decodificado, cae al cargado más cercano.
 */
function resolveScrubFrame(
  store: Record<SequenceId, SequenceStore>,
  sequence: SequenceId,
  floatIndex: number
): HTMLImageElement | null {
  const sequenceStore = store[sequence];
  if (sequenceStore.unavailable) return null;

  const nearestIndex = Math.round(clamp(floatIndex, 0, FRAME_COUNT - 1));
  return sequenceStore.frames[nearestIndex] ?? resolveFrame(store, sequence, nearestIndex);
}

/**
 * Ajuste "contain" con margen seguro para la micro cámara: muestra el fotograma
 * completo dentro del panel sin recortar el dron.
 */
function drawContain(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
  camera: CameraMotion = CAMERA_NEUTRAL
) {
  const { naturalWidth, naturalHeight } = image;
  if (naturalWidth === 0 || naturalHeight === 0) return;

  // Encaje completo con 6% de margen total: absorbe zoom y paneo mínimos.
  const scale = Math.min(width / naturalWidth, height / naturalHeight) * SAFE_CONTAIN;
  const zoom = clamp(camera.zoom, 1, 1.012);
  const drawWidth = naturalWidth * scale * zoom;
  const drawHeight = naturalHeight * scale * zoom;
  const x = (width - drawWidth) / 2 + camera.panX;
  const y = (height - drawHeight) / 2 + camera.panY;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, x, y, drawWidth, drawHeight);
}

/**
 * Dibuja el fotograma nítido sobre el fondo del tema y aplica la micro cámara.
 * El fundido entre frames solo existe en el relevo Ensamble → Operación.
 */
function paintFrame(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
  camera: CameraMotion = CAMERA_NEUTRAL,
  palette: CanvasPalette = FALLBACK_CANVAS_PALETTE
) {
  ctx.save();
  paintBackdrop(ctx, width, height, palette);
  ctx.globalAlpha = 1;
  drawContain(ctx, image, width, height, camera);
  ctx.restore();
}

/**
 * Caja que ocupa el fotograma "contain" dentro del canvas. Permite anclar los
 * callouts al borde real de la imagen en cualquier viewport.
 */
function frameBoundsFor(width: number, height: number) {
  const fittedWidth = Math.min(width, height * FRAME_ASPECT) * SAFE_CONTAIN;
  const fittedHeight = fittedWidth / FRAME_ASPECT;
  return {
    left: (width - fittedWidth) / 2,
    top: (height - fittedHeight) / 2,
    width: fittedWidth,
    height: fittedHeight,
  };
}

/**
 * Relevo 01 Ensamble → 02 Operación: ambos fotogramas se desplazan de derecha
 * a izquierda como diapositivas contiguas. Nunca se superponen ni se mezclan
 * con alpha, así se distinguen ensamble y operación en todo momento.
 */
function paintRelevo(
  ctx: CanvasRenderingContext2D,
  fromImage: HTMLImageElement | null,
  toImage: HTMLImageElement | null,
  transition: StageTransition,
  width: number,
  height: number,
  camera: CameraMotion,
  palette: CanvasPalette = FALLBACK_CANVAS_PALETTE
) {
  // Si falta una de las dos secuencias, mantiene el fotograma disponible sin fundidos.
  if (!fromImage || !toImage) {
    const image = toImage ?? fromImage;
    if (image) paintFrame(ctx, image, width, height, camera, palette);
    else paintBackdrop(ctx, width, height, palette);
    return;
  }

  const mix = clamp(transition.mix, 0, 1);
  const offset = mix * width;

  const paintSlide = (image: HTMLImageElement, translateX: number) => {
    ctx.save();
    ctx.translate(translateX, 0);
    paintFrame(ctx, image, width, height, camera, palette);
    ctx.restore();
  };

  paintSlide(fromImage, -offset);
  paintSlide(toImage, width - offset);
}

/** Respaldo estático en canvas cuando faltan medios o aún no hay fotogramas. */
function paintPlaceholder(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  title: string,
  subtitle: string,
  palette: CanvasPalette = FALLBACK_CANVAS_PALETTE
) {
  ctx.save();
  paintBackdrop(ctx, width, height, palette);

  const radius = Math.max(width, height) * 0.65;
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.46,
    0,
    width / 2,
    height * 0.46,
    radius
  );
  glow.addColorStop(0, palette.glow);
  glow.addColorStop(0.45, palette.glowMid);
  glow.addColorStop(1, palette.glowFade);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const step = 72;
  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0.5; x < width; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0.5; y < height; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  const inset = width < 640 ? 16 : 32;
  ctx.strokeRect(
    inset + 0.5,
    inset + 0.5,
    Math.max(1, width - inset * 2 - 1),
    Math.max(1, height - inset * 2 - 1)
  );

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = palette.accent;
  ctx.fillRect(width / 2 - 14, height / 2 - 34, 28, 2);

  const titleSize = width < 640 ? 13 : 16;
  ctx.fillStyle = palette.text;
  ctx.font = `600 ${titleSize}px ${CANVAS_MONO_FONT}`;
  ctx.fillText(title, width / 2, height / 2 - 10);

  ctx.fillStyle = palette.muted;
  ctx.font = `400 ${Math.max(10, titleSize - 4)}px ${CANVAS_MONO_FONT}`;
  ctx.fillText(subtitle, width / 2, height / 2 + 16);
  ctx.restore();
}

function setText(node: HTMLElement | null, value: string) {
  if (node && node.textContent !== value) node.textContent = value;
}

interface ScrollFrameStageProps {
  id?: string;
  className?: string;
}

export default function ScrollFrameStage({
  id = "proceso",
  className = "",
}: ScrollFrameStageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameLabelRef = useRef<HTMLParagraphElement>(null);
  const percentLabelRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const calloutRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [reducedMotion, setReducedMotion] = useState(false);

  // Preferencia de movimiento reducido, sincronizada también si cambia en caliente.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const ctx = context;
    const store = createStore();
    const inFlight = new Set<HTMLImageElement>();
    const viewport = { width: 0, height: 0 };
    // Móvil/tablet (<1024 px) usa la secuencia 960×540 para reducir memoria de decodificación.
    const frameVariant: FrameVariant = window.matchMedia("(max-width: 1023px)").matches
      ? "sm"
      : "hd";
    section.dataset.frameVariant = frameVariant;
    // Limpia callouts de una ejecución previa (p. ej. al activar reduced-motion en caliente).
    for (const node of calloutRefs.current) {
      if (node) node.dataset.visible = "false";
    }
    let activeCallout = -2;

    let cancelled = false;
    let rafId = 0;
    let targetProgress = 0;
    let displayedProgress = 0;
    let lastFrameTime = 0;
    let hasSize = false;
    const stageRoot = section.closest<HTMLElement>("[data-stage-scroll]");
    type StageLayoutState = "ensamble" | "operacion" | "estatico";

    // Relevo en 3 tiempos acoplado a la velocidad de scroll: salida 156ms → viaje FLIP 480ms → entrada 380ms.
    const LAYOUT_EXIT_MS = 156;
    const LAYOUT_TRAVEL_MS = 480;
    const LAYOUT_ENTER_MS = 380;
    const LAYOUT_ENTER_STAGGER_MS = 96;

    let layoutState: StageLayoutState | "" = "";
    let layoutTarget: StageLayoutState | null = null;
    let layoutTimers: number[] = [];
    let layoutAnimation: Animation | null = null;
    let sweepActive = false;
    let lastSweepX = "";
    let lastSweepOpacity = "";
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let scrollVelocity = 0;
    let palette = readCanvasPalette();

    // El canvas no hereda clases Tailwind: al cambiar data-theme se relee la paleta y se repinta.
    const themeObserver = new MutationObserver(() => {
      palette = readCanvasPalette();
      paint();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const applyCanvasSize = () => {
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      viewport.width = width;
      viewport.height = height;
      hasSize = true;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      const bounds = frameBoundsFor(width, height);
      section.style.setProperty("--stage-frame-left", `${bounds.left.toFixed(2)}px`);
      section.style.setProperty("--stage-frame-top", `${bounds.top.toFixed(2)}px`);
      section.style.setProperty("--stage-frame-width", `${bounds.width.toFixed(2)}px`);
      section.style.setProperty("--stage-frame-height", `${bounds.height.toFixed(2)}px`);
    };

    const clearLayoutTimers = () => {
      for (const timerId of layoutTimers) window.clearTimeout(timerId);
      layoutTimers = [];
    };

    /** Escala 1→0.68 según velocidad de scroll (px/ms) para no encolar el relevo. */
    const getTransitionPace = () =>
      clamp(1 - Math.max(0, scrollVelocity - 0.35) * 0.14, 0.68, 1);

    const cancelLayoutAnimation = () => {
      if (!layoutAnimation) return;
      layoutAnimation.cancel();
      layoutAnimation = null;
    };

    const clearLayoutHints = () => {
      if (!stageRoot) return;
      delete stageRoot.dataset.stageTransition;
      cancelLayoutAnimation();
      stageRoot.style.removeProperty("--stage-pace");
      stageRoot.style.removeProperty("--stage-exit-x");
      stageRoot.style.removeProperty("--stage-enter-x");
    };

    const applyStageLayout = (next: StageLayoutState) => {
      layoutState = next;
      if (stageRoot) stageRoot.dataset.stageState = next;
    };

    /** Asienta el relevo si cambia el viewport/zoom a mitad de camino: sin transforms colgados. */
    const settleLayoutTransition = () => {
      if (!stageRoot) return;
      const pending =
        layoutTarget !== null ||
        Boolean(stageRoot.dataset.stageTransition) ||
        layoutAnimation !== null;
      if (!pending) return;
      clearLayoutTimers();
      cancelLayoutAnimation();
      if (layoutTarget) applyStageLayout(layoutTarget);
      layoutTarget = null;
      clearLayoutHints();
    };

    const beginLayoutTransition = (next: StageLayoutState) => {
      if (!stageRoot) {
        applyStageLayout(next);
        return;
      }

      const root = stageRoot;
      clearLayoutTimers();
      cancelLayoutAnimation();

      const forward = layoutState === "ensamble" && next === "operacion";
      const reverse = layoutState === "operacion" && next === "ensamble";
      const desktop = window.matchMedia("(min-width: 1024px)").matches;

      // Arranque inicial, móvil o paso a/desde movimiento reducido: cambio directo, sin relevo animado.
      if (!forward && !reverse) {
        layoutTarget = null;
        clearLayoutHints();
        applyStageLayout(next);
        return;
      }

      if (!desktop) {
        layoutTarget = null;
        clearLayoutHints();
        applyStageLayout(next);
        return;
      }

      const pace = getTransitionPace();
      const exitMs = Math.round(LAYOUT_EXIT_MS * pace);
      const travelMs = Math.round(LAYOUT_TRAVEL_MS * pace);
      const enterMs = Math.round(LAYOUT_ENTER_MS * pace);
      const staggerMs = Math.round(LAYOUT_ENTER_STAGGER_MS * pace);

      layoutTarget = next;
      root.style.setProperty("--stage-pace", pace.toFixed(3));
      root.style.setProperty("--stage-exit-x", forward ? "-12px" : "12px");
      root.style.setProperty("--stage-enter-x", forward ? "16px" : "-16px");
      root.dataset.stageTransition = "exit";

      const schedule = (delay: number, run: () => void) => {
        const timerId = window.setTimeout(() => {
          layoutTimers = layoutTimers.filter((id) => id !== timerId);
          if (cancelled) return;
          run();
        }, delay);
        layoutTimers.push(timerId);
      };

      // Salida terminada: el orden se invierte y el visor viaja con FLIP (movimiento en pantalla: ease-in-out).
      schedule(exitMs, () => {
        const panel = root.querySelector<HTMLElement>(".stage-visual-panel");
        const beforeLeft = panel ? panel.getBoundingClientRect().left : null;

        applyStageLayout(next);
        root.dataset.stageTransition = "travel";

        if (
          !panel ||
          beforeLeft === null ||
          typeof panel.animate !== "function" ||
          !window.matchMedia("(min-width: 1024px)").matches ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          return;
        }

        const deltaX = beforeLeft - panel.getBoundingClientRect().left;
        if (Math.abs(deltaX) < 0.5) return;

        const animation = panel.animate(
          [
            { transform: `translate3d(${deltaX.toFixed(2)}px, 0, 0)` },
            { transform: "translate3d(0, 0, 0)" },
          ],
          {
            duration: travelMs,
            easing: "cubic-bezier(0.65, 0, 0.35, 1)",
          }
        );
        layoutAnimation = animation;
        animation.onfinish = () => {
          if (layoutAnimation === animation) layoutAnimation = null;
        };
        animation.oncancel = () => {
          if (layoutAnimation === animation) layoutAnimation = null;
        };
      });

      // El visor se asentó en su nueva columna; la editorial entra por bloques.
      schedule(exitMs + travelMs, () => {
        root.dataset.stageTransition = "enter";
      });

      // Entrada escalonada terminada: se limpian pistas y estilos temporales.
      schedule(exitMs + travelMs + enterMs + staggerMs, () => {
        delete root.dataset.stageTransition;
        cancelLayoutAnimation();
        root.style.removeProperty("--stage-pace");
        root.style.removeProperty("--stage-exit-x");
        root.style.removeProperty("--stage-enter-x");
        layoutTarget = null;
      });
    };

    const syncStageLayoutState = (sample: StageSample) => {
      if (!stageRoot) return;

      const transitionMix =
        sample.phase === "relevo" && sample.transition ? sample.transition.mix : null;
      const operation =
        sample.phase === "operacion" ||
        (transitionMix !== null &&
          (layoutState === "operacion" ? transitionMix > 0.42 : transitionMix >= 0.58));
      const next: StageLayoutState = reducedMotion
        ? "estatico"
        : operation
          ? "operacion"
          : "ensamble";

      if (reducedMotion) {
        if (layoutState !== next || layoutTarget !== null) {
          clearLayoutTimers();
          layoutTarget = null;
          clearLayoutHints();
          applyStageLayout(next);
        } else if (stageRoot.dataset.stageTransition) {
          clearLayoutHints();
        }
        return;
      }

      if (next === layoutState) {
        // El scroll volvió al estado original antes de terminar: se cancela el relevo pendiente.
        if (layoutTarget !== null && layoutTarget !== next) {
          clearLayoutTimers();
          layoutTarget = null;
          clearLayoutHints();
        }
        return;
      }

      if (next === layoutTarget) return;
      beginLayoutTransition(next);
    };

    // Barrido direccional: la línea recorre el marco de izquierda a derecha durante el relevo.
    const syncSweep = (sample: StageSample) => {
      if (!stageRoot) return;
      const mix =
        sample.phase === "relevo" && sample.transition
          ? clamp(sample.transition.mix, 0, 1)
          : null;

      if (mix === null) {
        if (!sweepActive) return;
        sweepActive = false;
        stageRoot.style.setProperty("--stage-sweep-x", "-100%");
        stageRoot.style.setProperty("--stage-sweep-opacity", "0");
        lastSweepX = "";
        lastSweepOpacity = "";
        return;
      }

      sweepActive = true;
      // Acompaña el relevo de derecha a izquierda, igual que los fotogramas.
      const sweepX = `${(-mix * 100).toFixed(2)}%`;
      const sweepOpacity = (Math.sin(Math.PI * mix) * 0.85).toFixed(3);

      if (sweepX !== lastSweepX) {
        stageRoot.style.setProperty("--stage-sweep-x", sweepX);
        lastSweepX = sweepX;
      }
      if (sweepOpacity !== lastSweepOpacity) {
        stageRoot.style.setProperty("--stage-sweep-opacity", sweepOpacity);
        lastSweepOpacity = sweepOpacity;
      }
    };

    const syncHud = (sample: StageSample, hasPixels: boolean) => {
      const isStatic = sample.phase === "estatico";

      const frameText = hasPixels
        ? `F ${padIndex(sample.index + 1)} / ${padIndex(FRAME_COUNT)}`
        : `F --- / ${padIndex(FRAME_COUNT)}`;
      setText(frameLabelRef.current, frameText);

      const sequenceProgress = isStatic ? 0 : sample.sequenceProgress;
      const percentText = isStatic
        ? "FIJO"
        : `${String(Math.round(sequenceProgress * 100)).padStart(3, "0")}%`;
      setText(percentLabelRef.current, percentText);

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${sequenceProgress})`;
      }

      section.dataset.phase = sample.phase;
      section.dataset.sequence = sample.sequence;
      section.dataset.frame = padIndex(sample.index + 1);
      section.dataset.sequenceProgress = sequenceProgress.toFixed(3);
      section.dataset.transition = sample.transition
        ? sample.transition.mix.toFixed(3)
        : sample.phase === "operacion"
          ? "1"
          : "0";
      section.dataset.reducedMotion = String(reducedMotion);
      syncStageLayoutState(sample);
      syncSweep(sample);
      syncCallouts(sample);
    };

    /** Activa un único callout por etapa; en movimiento reducido no se muestran. */
    const syncCallouts = (sample: StageSample) => {
      const next =
        reducedMotion || sample.phase === "estatico"
          ? -1
          : calloutIndexFor(displayedProgress);
      if (next === activeCallout) return;
      activeCallout = next;
      const nodes = calloutRefs.current;
      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        if (node) node.dataset.visible = index === next ? "true" : "false";
      }
    };

    const paint = () => {
      if (cancelled || !hasSize) return;
      const { width, height } = viewport;
      if (width <= 0 || height <= 0) return;

      const sample = sampleStage(displayedProgress, reducedMotion);
      const camera = cameraFor(displayedProgress, reducedMotion);
      const bothUnavailable = store.ensamble.unavailable && store.operacion.unavailable;

      if (sample.phase === "estatico") {
        const image = resolveFrame(store, sample.sequence, sample.index);
        if (image) {
          paintFrame(ctx, image, width, height, CAMERA_NEUTRAL, palette);
        } else {
          paintPlaceholder(
            ctx,
            width,
            height,
            "ENCUADRE ESTÁTICO",
            store.ensamble.unavailable
              ? "Medios no disponibles · vista fija"
              : "Movimiento reducido · cargando encuadre",
            palette
          );
        }
        syncHud(sample, image !== null);
        return;
      }

      if (sample.phase === "relevo" && sample.transition) {
        const transition = sample.transition;
        const fromImage = resolveFrame(
          store,
          transition.fromSequence,
          transition.fromIndex
        );
        const toImage = resolveFrame(store, transition.toSequence, transition.toIndex);

        if (fromImage || toImage) {
          paintRelevo(ctx, fromImage, toImage, transition, width, height, camera, palette);
        } else if (bothUnavailable) {
          paintPlaceholder(
            ctx,
            width,
            height,
            "RELEVO VISUAL",
            "Medios no disponibles · vista estática",
            palette
          );
        } else {
          // Si ninguno de los dos fotogramas llegó aún, fondo limpio del tema vigente.
          paintBackdrop(ctx, width, height, palette);
        }
        syncHud(sample, fromImage !== null || toImage !== null);
        return;
      }

      const image = resolveScrubFrame(store, sample.sequence, sample.floatIndex);
      if (image) {
        paintFrame(ctx, image, width, height, camera, palette);
      } else {
        paintPlaceholder(
          ctx,
          width,
          height,
          sample.phase === "ensamble" ? "01 · ENSAMBLE" : "02 · OPERACIÓN",
          store[sample.sequence].unavailable
            ? "Medios no disponibles · vista estática"
            : "Cargando registro visual…",
          palette
        );
      }
      syncHud(sample, image !== null);
    };

    // Scrub suavizado: lerp/damping exponencial hacia el progreso real de scroll.
    const tick = (now: number) => {
      rafId = 0;
      if (cancelled) return;

      if (!reducedMotion) {
        const delta = Math.min(Math.max(now - lastFrameTime, 0), 64);
        displayedProgress = dampProgress(
          displayedProgress,
          targetProgress,
          delta,
          SCRUB_TIME_CONSTANT_MS
        );

        if (Math.abs(targetProgress - displayedProgress) < SCRUB_SETTLE_EPSILON) {
          displayedProgress = targetProgress;
        }
      } else {
        // Movimiento reducido: salto directo, sin inercia ni frames residuales.
        displayedProgress = targetProgress;
      }

      lastFrameTime = now;
      paint();

      if (
        !reducedMotion &&
        displayedProgress !== targetProgress
      ) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const requestDraw = () => {
      if (cancelled || rafId) return;
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    const updateProgress = () => {
      if (reducedMotion) {
        targetProgress = 0;
        displayedProgress = 0;
        return;
      }
      // En escritorio el recorrido lo marca la sección split completa (columna
      // izquierda); en móvil, esta misma sección potencia su visor sticky.
      const driver =
        (desktopQuery.matches
          ? section.closest<HTMLElement>("[data-stage-scroll]")
          : null) ?? section;
      const rect = driver.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      targetProgress = scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 0;
    };

    const handleScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const deltaTime = Math.max(now - lastScrollTime, 1);
      const instantVelocity = Math.abs(y - lastScrollY) / deltaTime;
      if (deltaTime > 100) {
        // Tras una pausa, la velocidad anterior no debe comprimir el siguiente relevo.
        scrollVelocity = instantVelocity;
      } else {
        scrollVelocity += (instantVelocity - scrollVelocity) * 0.35;
      }
      lastScrollY = y;
      lastScrollTime = now;

      updateProgress();
      updateFocus();
      pumpQueue();
      requestDraw();
    };

    const handleResize = () => {
      // Un resize/zoom a mitad del viaje FLIP asienta el layout en vez de dejar un transform obsoleto.
      settleLayoutTransition();
      scrollVelocity = 0;
      lastScrollY = window.scrollY;
      lastScrollTime = performance.now();
      applyCanvasSize();
      updateProgress();
      displayedProgress = targetProgress;
      updateFocus();
      pumpQueue();
      paint();
    };

    // Cola de precarga progresiva con prioridad dinámica según el playhead.
    const pending: PreloadTask[] = [];
    const seen = new Set<string>();
    let enqueueOrder = 0;
    let focusSequence: SequenceId = "ensamble";
    let focusIndex = 0;
    const decodeQueue: DecodeTask[] = [];
    let activeDecodes = 0;
    let decodeTimer = 0;

    const enqueue = (sequence: SequenceId, index: number) => {
      const key = `${sequence}:${index}`;
      if (seen.has(key)) return;
      seen.add(key);
      pending.push({ sequence, index, order: enqueueOrder });
      enqueueOrder += 1;
    };

    if (reducedMotion) {
      enqueue("ensamble", STATIC_FRAME_INDEX);
    } else {
      // Ráfaga inicial: frame 0 y los primeros 15 fotogramas de ensamble visibles cuanto antes.
      for (let index = 0; index < INITIAL_BURST_COUNT; index += 1) {
        enqueue("ensamble", index);
      }
      // Entrada de operación lista antes del relevo.
      for (let index = 0; index < RELEVO_PREROLL_COUNT; index += 1) {
        enqueue("operacion", index);
      }
      // Fotogramas clave y resto de ambas secuencias en segundo plano.
      enqueue("ensamble", FRAME_COUNT - 1);
      enqueue("operacion", FRAME_COUNT - 1);
      for (const sequence of SEQUENCES) {
        for (let index = 0; index < FRAME_COUNT; index += 1) {
          enqueue(sequence, index);
        }
      }
    }

    function updateFocus() {
      const sample = sampleStage(reducedMotion ? 0 : targetProgress, reducedMotion);
      focusSequence = sample.sequence;
      focusIndex = sample.index;
    }

    let activeLoads = 0;

    /** Prioriza lo cercano al fotograma activo y los extremos de cada secuencia. */
    function taskPriority(task: PreloadTask) {
      let score = 0;

      if (task.sequence === focusSequence) {
        const distance = Math.abs(task.index - focusIndex);
        score += Math.max(0, 3000 - distance * 60);
      }

      // La ráfaga inicial y la entrada de operación se adelantan al precargado lejano.
      if (task.sequence === "ensamble" && task.index < INITIAL_BURST_COUNT) score += 800;
      if (task.sequence === "operacion" && task.index < RELEVO_PREROLL_COUNT) score += 2200;

      if (task.index === 0) score += 1200;
      else if (task.index === FRAME_COUNT - 1) score += 600;

      return score;
    }

    function pumpQueue() {
      if (cancelled) return;

      while (activeLoads < MAX_CONCURRENT_LOADS && pending.length > 0) {
        let bestPosition = -1;
        let bestScore = -Infinity;
        let bestOrder = Infinity;

        for (let position = 0; position < pending.length; position += 1) {
          const task = pending[position];
          const sequenceStore = store[task.sequence];

          if (sequenceStore.unavailable || sequenceStore.frames[task.index]) {
            pending.splice(position, 1);
            position -= 1;
            continue;
          }

          const score = taskPriority(task);
          if (score > bestScore || (score === bestScore && task.order < bestOrder)) {
            bestScore = score;
            bestOrder = task.order;
            bestPosition = position;
          }
        }

        if (bestPosition === -1) break;

        const [task] = pending.splice(bestPosition, 1);
        loadFrame(task.sequence, task.index);
      }
    }

    /**
     * Cola de decodificación explícita: como máximo dos imágenes decodifican a
     * la vez y cada lote espera un tick para no competir con el scroll inicial.
     */
    function flushDecodeQueue() {
      if (
        cancelled ||
        decodeTimer !== 0 ||
        activeDecodes >= MAX_CONCURRENT_DECODES ||
        decodeQueue.length === 0
      ) {
        return;
      }

      decodeTimer = window.setTimeout(() => {
        decodeTimer = 0;
        if (cancelled) return;

        while (activeDecodes < MAX_CONCURRENT_DECODES && decodeQueue.length > 0) {
          const task = decodeQueue.shift();
          if (!task) break;
          activeDecodes += 1;

          const finish = (decoded: boolean) => {
            activeDecodes -= 1;
            if (cancelled) return;
            task.settle(decoded);
            flushDecodeQueue();
          };

          if (typeof task.image.decode === "function") {
            task.image.decode().then(
              () => finish(true),
              () => finish(task.image.naturalWidth > 0)
            );
          } else {
            finish(task.image.naturalWidth > 0);
          }
        }
      }, DECODE_STAGGER_MS);
    }

    function loadFrame(sequence: SequenceId, index: number) {
      const sequenceStore = store[sequence];
      if (cancelled || sequenceStore.unavailable) return;

      activeLoads += 1;
      const image = new Image();
      image.decoding = "async";
      inFlight.add(image);

      let settled = false;
      const settle = (loaded: boolean) => {
        if (settled) return;
        settled = true;
        activeLoads -= 1;
        inFlight.delete(image);
        image.onload = null;
        image.onerror = null;

        if (cancelled) return;

        if (loaded && image.naturalWidth > 0 && !sequenceStore.unavailable) {
          sequenceStore.frames[index] = image;
        } else if (index === 0) {
          // Sin el primer fotograma se asume secuencia ausente y se usa el respaldo estático.
          sequenceStore.unavailable = true;
          sequenceStore.frames.fill(null);
        }

        requestDraw();
        pumpQueue();
      };

      // onload solo encola la decodificación; el frame se publica al decodificarse.
      image.onload = () => {
        decodeQueue.push({ image, settle });
        flushDecodeQueue();
      };
      image.onerror = () => settle(false);
      image.src = frameFile(sequence, index, frameVariant);
    }

    applyCanvasSize();
    updateProgress();
    displayedProgress = targetProgress;
    updateFocus();

    const resizeObserver = new ResizeObserver(() => {
      settleLayoutTransition();
      applyCanvasSize();
      paint();
    });
    resizeObserver.observe(canvas);

    if (!reducedMotion) {
      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", handleResize);
    }

    pumpQueue();
    requestDraw();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      clearLayoutTimers();
      cancelLayoutAnimation();
      if (decodeTimer !== 0) window.clearTimeout(decodeTimer);
      decodeQueue.length = 0;
      themeObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      if (stageRoot) {
        delete stageRoot.dataset.stageState;
        delete stageRoot.dataset.stageTransition;
        stageRoot.style.removeProperty("--stage-pace");
        stageRoot.style.removeProperty("--stage-exit-x");
        stageRoot.style.removeProperty("--stage-enter-x");
        stageRoot.style.removeProperty("--stage-sweep-x");
        stageRoot.style.removeProperty("--stage-sweep-opacity");
      }
      section.style.removeProperty("--stage-frame-left");
      section.style.removeProperty("--stage-frame-top");
      section.style.removeProperty("--stage-frame-width");
      section.style.removeProperty("--stage-frame-height");
      for (const image of inFlight) {
        image.onload = null;
        image.onerror = null;
      }
      inFlight.clear();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-label="Registro visual aéreo del proceso de ensamble y operación con dron"
      className={`relative h-[360svh] min-h-[1500px] w-full bg-background lg:sticky lg:top-0 lg:h-svh lg:min-h-0 lg:self-start ${className}`.trim()}
    >
      <div className="stage-visual-frame sticky top-16 h-[calc(100svh-4rem)] min-h-[420px] w-full overflow-hidden border-y border-hairline bg-background lg:static lg:h-full lg:min-h-0 lg:w-[calc(100%-0.75rem)] lg:border-y-0">
        <div className="stage-visual-content relative h-full w-full">
        {/* Respaldo estático: visible sin JavaScript o mientras llega el primer fotograma */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, var(--fallback-glow-1) 0%, var(--fallback-glow-2) 38%, var(--glow-transparent) 70%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
              backgroundSize: "72px 72px",
            }}
          />
          <div className="absolute inset-4 border border-hairline sm:inset-8" />
          <div className="absolute inset-0 flex items-center justify-center px-6">
            <p
              className="text-center text-[11px] uppercase tracking-[0.28em] text-zinc-400"
              style={monoStyle}
            >
              Registro aéreo · Dron / Ensamble / Operación
            </p>
          </div>
        </div>

        {/* Poster estático: cubre la espera de hidratación y el modo sin JavaScript. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3%] z-[1]"
        >
          <picture>
            <source
              media="(max-width: 1023px)"
              srcSet="/frames/ensamble/sm/frame_047.webp"
              type="image/webp"
            />
            <NextImage
              src="/frames/ensamble/frame_047.webp"
              alt=""
              fill
              unoptimized
              sizes="(max-width: 1023px) 100vw, 58vw"
              className="object-contain"
            />
          </picture>
        </div>

        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Secuencia visual con dron del proceso de ensamble y operación"
          className="relative z-10 block h-full w-full"
        >
          Registro visual con dron de ensamble y operación industrial. Activa JavaScript para
          visualizar la secuencia.
        </canvas>

        {/* Callouts por etapa: anclados al borde real del fotograma en todo viewport. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-[15]"
          style={{
            left: "var(--stage-frame-left, 0px)",
            top: "var(--stage-frame-top, 0px)",
            width: "var(--stage-frame-width, 100%)",
            height: "var(--stage-frame-height, 100%)",
          }}
        >
          {STAGE_CALLOUTS.map((callout, index) => (
            <div
              key={callout.id}
              ref={(node) => {
                calloutRefs.current[index] = node;
              }}
              data-callout={callout.id}
              data-visible="false"
              className="stage-callout absolute left-3 top-3 max-w-[calc(100%-1.5rem)] border border-hairline bg-surface-80 px-3 py-2.5 backdrop-blur-sm sm:left-4 sm:top-4 sm:max-w-[17rem] sm:px-3.5 sm:py-3"
            >
              <p
                className="text-[9px] uppercase tracking-[0.24em] text-zinc-500"
                style={monoStyle}
              >
                {callout.code}
              </p>
              <p className="mt-1.5 text-sm font-semibold tracking-[-0.01em] text-foreground">
                {callout.title}
              </p>
              <p className="mt-1.5 hidden text-[11px] leading-5 text-zinc-400 sm:block">
                {callout.detail}
              </p>
            </div>
          ))}
        </div>

        {/* HUD editorial sobre el lienzo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-5 pb-20 sm:p-7 sm:pb-20 lg:px-8 lg:pb-20 lg:pt-24 xl:px-10"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="border border-hairline bg-surface-80 px-3 py-2.5 backdrop-blur-sm sm:px-4">
              <p
                className="text-[10px] uppercase tracking-[0.28em] text-zinc-400"
                style={monoStyle}
              >
                Registro aéreo · RPAS
              </p>
              <div
                className="mt-1 w-[172px] overflow-hidden text-[11px] uppercase tracking-[0.2em] sm:w-[188px] sm:text-xs"
                style={monoStyle}
              >
                <div className="hud-scene-track flex w-[300%]">
                  <span className="w-1/3 shrink-0 whitespace-nowrap text-accent-text">
                    01 · Ensamble
                  </span>
                  <span className="w-1/3 shrink-0 whitespace-nowrap text-accent-text">
                    02 · Operación
                  </span>
                  <span className="w-1/3 shrink-0 whitespace-nowrap text-zinc-300">
                    Encuadre estático
                  </span>
                </div>
              </div>
            </div>
            <div className="hidden border border-hairline bg-surface-80 px-4 py-2.5 text-right backdrop-blur-sm sm:block">
              <p
                className="text-[10px] uppercase tracking-[0.28em] text-zinc-400"
                style={monoStyle}
              >
                Quinsac / Ficha RPAS
              </p>
              <p
                className="mt-1 text-xs tracking-[0.18em] text-zinc-200"
                style={monoStyle}
              >
                2 × {padIndex(FRAME_COUNT)} fotogramas
              </p>
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 sm:gap-4">
            <div className="border border-hairline bg-surface-80 px-2.5 py-2.5 backdrop-blur-sm sm:px-4">
              <p
                className="text-[10px] uppercase tracking-[0.28em] text-zinc-400"
                style={monoStyle}
              >
                Fotograma
              </p>
              <p
                ref={frameLabelRef}
                className="mt-1 whitespace-nowrap text-[11px] tracking-[0.16em] text-zinc-100 tabular-nums sm:text-sm sm:tracking-[0.18em]"
                style={monoStyle}
              >
                F 001 / {padIndex(FRAME_COUNT)}
              </p>
            </div>
            <div className="w-[9.25rem] border border-hairline bg-surface-80 px-2.5 py-2.5 backdrop-blur-sm sm:w-56 sm:px-4">
              <div
                className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-zinc-300 sm:gap-3 sm:tracking-[0.22em]"
                style={monoStyle}
              >
                <span className="block w-[76px] overflow-hidden">
                  <span className="hud-phase-track flex w-[300%]">
                    <span className="w-1/3 shrink-0 whitespace-nowrap">Ensamble</span>
                    <span className="w-1/3 shrink-0 whitespace-nowrap">Operación</span>
                    <span className="w-1/3 shrink-0 whitespace-nowrap">Estático</span>
                  </span>
                </span>
                <span ref={percentLabelRef} className="shrink-0 tabular-nums text-zinc-200">
                  000%
                </span>
              </div>
              <div className="mt-2 h-px w-full overflow-hidden bg-hairline">
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-left bg-accent-lime"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

