"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/** Fotogramas por secuencia: frame_001.webp … frame_096.webp */
const FRAME_COUNT = 96;
/** Scrub completo de ensamble (001..096): 0 → 0.47 del scroll. */
const ENSAMBLE_END = 0.47;
/** Fin del relevo breve sobre #12161A (0.47 → 0.53); después arranca operación. */
const RELEVO_END = 0.53;
/** Fotograma fijo usado cuando el usuario prefiere movimiento reducido. */
const STATIC_FRAME_INDEX = 47;
/** Límite de descargas simultáneas para no saturar red ni hilo principal. */
const MAX_CONCURRENT_LOADS = 6;
/** Constante de suavizado del scrub (ms): menor = respuesta más inmediata. */
const SCRUB_TIME_CONSTANT_MS = 90;

const SEQUENCES = ["ensamble", "operacion"] as const;
type SequenceId = (typeof SEQUENCES)[number];
type Phase = "ensamble" | "relevo" | "operacion" | "estatico";

interface SequenceStore {
  frames: Array<HTMLImageElement | null>;
  unavailable: boolean;
}

interface StageSample {
  phase: Phase;
  /** Secuencia activa en este punto del scroll. */
  sequence: SequenceId;
  /** Índice 0..95 dentro de la secuencia activa. */
  index: number;
  /** Opacidad del fotograma sobre el fondo #12161A (1 fuera del relevo). */
  alpha: number;
  /** Avance propio de la secuencia activa (0 → 1) durante su tramo de scroll. */
  sequenceProgress: number;
}

interface PreloadTask {
  sequence: SequenceId;
  index: number;
  /** Orden original de encolado para desempatar prioridades. */
  order: number;
}

const MONO_FONT =
  "var(--font-jetbrains-mono), 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const CANVAS_MONO_FONT =
  "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const monoStyle: CSSProperties = { fontFamily: MONO_FONT };

const PHASE_TITLE: Record<Phase, string> = {
  ensamble: "01 · Ensamble",
  relevo: "Relevo visual",
  operacion: "02 · Operación",
  estatico: "Encuadre estático",
};

const PHASE_SHORT: Record<Phase, string> = {
  ensamble: "Ensamble",
  relevo: "Relevo",
  operacion: "Operación",
  estatico: "Estático",
};

const frameFile = (sequence: SequenceId, index: number) =>
  `/frames/${sequence}/frame_${String(index + 1).padStart(3, "0")}.webp`;

const padIndex = (value: number) => String(value).padStart(3, "0");

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Curva del relevo: arranque y cierre suaves, sin cortes en los extremos. */
const easeInOutCubic = (value: number) =>
  value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;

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
 * 1. Ensamble (001..096) con su propio avance.
 * 2. Relevo breve sobre #12161A: fundido de salida y entrada sin mezclar ambas tomas.
 * 3. Operación (001..096) con su propio avance.
 */
function sampleStage(progress: number, reducedMotion: boolean): StageSample {
  if (reducedMotion) {
    return {
      phase: "estatico",
      sequence: "ensamble",
      index: STATIC_FRAME_INDEX,
      alpha: 1,
      sequenceProgress: 0,
    };
  }

  const p = clamp(progress, 0, 1);

  if (p <= ENSAMBLE_END) {
    const sequenceProgress = clamp(p / ENSAMBLE_END, 0, 1);
    return {
      phase: "ensamble",
      sequence: "ensamble",
      index: Math.round(sequenceProgress * (FRAME_COUNT - 1)),
      alpha: 1,
      sequenceProgress,
    };
  }

  if (p < RELEVO_END) {
    const half = (RELEVO_END - ENSAMBLE_END) / 2;

    if (p < ENSAMBLE_END + half) {
      // Salida del ensamble: el último fotograma se funde hacia #12161A.
      const fade = easeInOutCubic(clamp((p - ENSAMBLE_END) / half, 0, 1));
      return {
        phase: "relevo",
        sequence: "ensamble",
        index: FRAME_COUNT - 1,
        alpha: 1 - fade,
        sequenceProgress: 1,
      };
    }

    // Entrada de operación: el primer fotograma emerge desde #12161A.
    const fade = easeInOutCubic(
      clamp((p - (ENSAMBLE_END + half)) / half, 0, 1)
    );
    return {
      phase: "relevo",
      sequence: "operacion",
      index: 0,
      alpha: fade,
      sequenceProgress: 0,
    };
  }

  const sequenceProgress = clamp((p - RELEVO_END) / (1 - RELEVO_END), 0, 1);
  return {
    phase: "operacion",
    sequence: "operacion",
    index: Math.round(sequenceProgress * (FRAME_COUNT - 1)),
    alpha: 1,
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

function paintBackdrop(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#12161A";
  ctx.fillRect(0, 0, width, height);
}

/**
 * Ajuste "contain": muestra el fotograma completo dentro del panel sin recortar
 * el dron. No aplica zoom durante el relevo, solo el fundido sobre #12161A.
 */
function drawContain(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number
) {
  const { naturalWidth, naturalHeight } = image;
  if (naturalWidth === 0 || naturalHeight === 0) return;

  // Encaje completo del fotograma: evita recortes del dron y escala progresiva.
  const scale = Math.min(width / naturalWidth, height / naturalHeight);
  const drawWidth = naturalWidth * scale;
  const drawHeight = naturalHeight * scale;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    image,
    (width - drawWidth) / 2,
    (height - drawHeight) / 2,
    drawWidth,
    drawHeight
  );
}

function paintSingle(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number
) {
  ctx.save();
  paintBackdrop(ctx, width, height);
  ctx.globalAlpha = 1;
  drawContain(ctx, image, width, height);
  ctx.restore();
}

/**
 * Relevo limpio sobre #12161A: un solo fotograma con globalAlpha, sin mezclar
 * ensamble y operación en el mismo cuadro. En alpha 0 solo se ve el fondo.
 */
function paintFadeOnBackdrop(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  alpha: number,
  width: number,
  height: number
) {
  ctx.save();
  paintBackdrop(ctx, width, height);
  ctx.globalAlpha = clamp(alpha, 0, 1);
  drawContain(ctx, image, width, height);
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** Respaldo estático en canvas cuando faltan medios o aún no hay fotogramas. */
function paintPlaceholder(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  title: string,
  subtitle: string
) {
  ctx.save();
  paintBackdrop(ctx, width, height);

  const radius = Math.max(width, height) * 0.65;
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.46,
    0,
    width / 2,
    height * 0.46,
    radius
  );
  glow.addColorStop(0, "rgba(30, 92, 55, 0.42)");
  glow.addColorStop(0.45, "rgba(30, 92, 55, 0.14)");
  glow.addColorStop(1, "rgba(30, 92, 55, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const step = 72;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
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
  ctx.fillStyle = "#82DF26";
  ctx.fillRect(width / 2 - 14, height / 2 - 34, 28, 2);

  const titleSize = width < 640 ? 13 : 16;
  ctx.fillStyle = "#E8EDF0";
  ctx.font = `600 ${titleSize}px ${CANVAS_MONO_FONT}`;
  ctx.fillText(title, width / 2, height / 2 - 10);

  ctx.fillStyle = "rgba(232, 237, 240, 0.62)";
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
  const sceneLabelRef = useRef<HTMLParagraphElement>(null);
  const frameLabelRef = useRef<HTMLParagraphElement>(null);
  const phaseLabelRef = useRef<HTMLSpanElement>(null);
  const percentLabelRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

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

    let cancelled = false;
    let rafId = 0;
    let targetProgress = 0;
    let displayedProgress = 0;
    let lastFrameTime = 0;
    let hasSize = false;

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
    };

    const syncHud = (sample: StageSample, hasPixels: boolean) => {
      setText(sceneLabelRef.current, PHASE_TITLE[sample.phase]);
      setText(phaseLabelRef.current, PHASE_SHORT[sample.phase]);

      const frameText = hasPixels
        ? `F ${padIndex(sample.index + 1)} / ${padIndex(FRAME_COUNT)}`
        : `F --- / ${padIndex(FRAME_COUNT)}`;
      setText(frameLabelRef.current, frameText);

      const isStatic = sample.phase === "estatico";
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
      section.dataset.reducedMotion = String(reducedMotion);
    };

    const paint = () => {
      if (cancelled || !hasSize) return;
      const { width, height } = viewport;
      if (width <= 0 || height <= 0) return;

      const sample = sampleStage(displayedProgress, reducedMotion);
      const image = resolveFrame(store, sample.sequence, sample.index);
      const bothUnavailable = store.ensamble.unavailable && store.operacion.unavailable;

      if (sample.phase === "estatico") {
        if (image) {
          paintSingle(ctx, image, width, height);
        } else {
          paintPlaceholder(
            ctx,
            width,
            height,
            "ENCUADRE ESTÁTICO",
            store.ensamble.unavailable
              ? "Medios no disponibles · vista fija"
              : "Movimiento reducido · cargando encuadre"
          );
        }
        syncHud(sample, image !== null);
        return;
      }

      if (sample.phase === "relevo") {
        if (image) {
          paintFadeOnBackdrop(ctx, image, sample.alpha, width, height);
        } else if (bothUnavailable) {
          paintPlaceholder(
            ctx,
            width,
            height,
            "RELEVO VISUAL",
            "Medios no disponibles · vista estática"
          );
        } else {
          // Si el fotograma aún no llega, el relevo se mantiene limpio sobre #12161A.
          paintBackdrop(ctx, width, height);
        }
        syncHud(sample, image !== null);
        return;
      }

      if (image) {
        paintSingle(ctx, image, width, height);
      } else {
        paintPlaceholder(
          ctx,
          width,
          height,
          sample.phase === "ensamble" ? "01 · ENSAMBLE" : "02 · OPERACIÓN",
          store[sample.sequence].unavailable
            ? "Medios no disponibles · vista estática"
            : "Cargando registro visual…"
        );
      }
      syncHud(sample, image !== null);
    };

    // Scrub suavizado: el playhead persigue el objetivo con amortiguación exponencial.
    const tick = (now: number) => {
      rafId = 0;
      if (cancelled) return;

      if (!reducedMotion) {
        const delta = Math.min(Math.max(now - lastFrameTime, 0), 64);
        const factor = 1 - Math.exp(-delta / SCRUB_TIME_CONSTANT_MS);
        displayedProgress += (targetProgress - displayedProgress) * factor;

        if (Math.abs(targetProgress - displayedProgress) < 0.0004) {
          displayedProgress = targetProgress;
        }
      }

      lastFrameTime = now;
      paint();

      if (!reducedMotion && displayedProgress !== targetProgress) {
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
      updateProgress();
      updateFocus();
      pumpQueue();
      requestDraw();
    };

    const handleResize = () => {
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
      // Fotogramas clave de ambas secuencias antes del precargado de fondo.
      enqueue("ensamble", 0);
      enqueue("operacion", 0);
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

      image.onload = () => settle(true);
      image.onerror = () => settle(false);
      image.src = frameFile(sequence, index);
    }

    applyCanvasSize();
    updateProgress();
    displayedProgress = targetProgress;
    updateFocus();

    const resizeObserver = new ResizeObserver(() => {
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
      resizeObserver.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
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
      className={`relative h-[260svh] min-h-[1500px] w-full bg-[#12161A] lg:sticky lg:top-0 lg:h-svh lg:min-h-0 lg:self-start ${className}`.trim()}
    >
      <div className="sticky top-16 h-[calc(100svh-4rem)] min-h-[420px] w-full overflow-hidden border-y border-white/[0.08] bg-[#12161A] lg:static lg:h-full lg:min-h-0 lg:border-y-0">
        {/* Respaldo estático: visible sin JavaScript o mientras llega el primer fotograma */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(30, 92, 55, 0.38) 0%, rgba(30, 92, 55, 0.12) 38%, rgba(18, 22, 26, 0) 70%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px)",
              backgroundSize: "72px 72px",
            }}
          />
          <div className="absolute inset-4 border border-white/[0.08] sm:inset-8" />
          <div className="absolute inset-0 flex items-center justify-center px-6">
            <p
              className="text-center text-[11px] uppercase tracking-[0.28em] text-zinc-500"
              style={monoStyle}
            >
              Registro aéreo · Dron / Ensamble / Operación
            </p>
          </div>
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

        {/* HUD editorial sobre el lienzo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-5 sm:p-7 lg:px-8 lg:pb-8 lg:pt-24 xl:px-10"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="border border-white/[0.08] bg-[#161C21]/80 px-3 py-2.5 backdrop-blur-sm sm:px-4">
              <p
                className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                style={monoStyle}
              >
                Registro aéreo · RPAS
              </p>
              <p
                ref={sceneLabelRef}
                className="mt-1 text-[11px] uppercase tracking-[0.2em] text-[#82DF26] sm:text-xs"
                style={monoStyle}
              >
                01 · Ensamble
              </p>
            </div>
            <div className="hidden border border-white/[0.08] bg-[#161C21]/80 px-4 py-2.5 text-right backdrop-blur-sm sm:block">
              <p
                className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                style={monoStyle}
              >
                Quinsac / Ficha RPAS
              </p>
              <p
                className="mt-1 text-xs tracking-[0.18em] text-zinc-300"
                style={monoStyle}
              >
                2 × {padIndex(FRAME_COUNT)} fotogramas
              </p>
            </div>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="border border-white/[0.08] bg-[#161C21]/80 px-3 py-2.5 backdrop-blur-sm sm:px-4">
              <p
                className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                style={monoStyle}
              >
                Fotograma
              </p>
              <p
                ref={frameLabelRef}
                className="mt-1 text-xs tracking-[0.18em] text-zinc-100 tabular-nums sm:text-sm"
                style={monoStyle}
              >
                F 001 / {padIndex(FRAME_COUNT)}
              </p>
            </div>
            <div className="w-32 border border-white/[0.08] bg-[#161C21]/80 px-3 py-2.5 backdrop-blur-sm sm:w-56 sm:px-4">
              <div
                className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.22em] text-zinc-400"
                style={monoStyle}
              >
                <span ref={phaseLabelRef}>Ensamble</span>
                <span ref={percentLabelRef} className="tabular-nums text-zinc-200">
                  000%
                </span>
              </div>
              <div className="mt-2 h-px w-full overflow-hidden bg-white/[0.08]">
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-left bg-[#82DF26]"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

