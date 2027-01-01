import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";

/**
 * Pipeline reproducible de fotogramas para ScrollFrameStage.
 *
 * - Por defecto extrae 96 fotogramas WebP 1440×810 desde los videos de la raíz
 *   y luego deriva la variante móvil 960×540 en `<secuencia>/sm/`.
 * - Con `--sm-only` solo deriva la variante móvil desde los fotogramas 1440×810
 *   ya existentes (útil cuando los videos fuente no están en el repo).
 */

const FRAME_LIMIT = 96;
const DESKTOP_WIDTH = 1440;
const MOBILE_WIDTH = 960;
const QUALITY = "90";
const FRAME_PATTERN = /^frame_\d{3}\.webp$/;

const jobs = [
  { input: "ensamble.mp4", dir: "public/frames/ensamble" },
  { input: "operacion.mp4", dir: "public/frames/operacion" },
];

const args = new Set(process.argv.slice(2));
const smOnly = args.has("--sm-only");
const root = process.cwd();

function listFrames(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => FRAME_PATTERN.test(name))
    .sort();
}

function cleanFrames(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const name of listFrames(dir)) {
    fs.rmSync(path.join(dir, name));
  }
}

function assertFrameCount(dir, label) {
  const count = listFrames(dir).length;
  if (count !== FRAME_LIMIT) {
    throw new Error(`${label}: se esperaban ${FRAME_LIMIT} fotogramas y se generaron ${count}`);
  }
}

function runFfmpeg(ffmpegArgs) {
  execFileSync(ffmpegInstaller.path, ffmpegArgs, { stdio: "inherit" });
}

function extractDesktop(job) {
  const inputPath = path.join(root, job.input);
  const outDir = path.join(root, job.dir);
  if (!fs.existsSync(inputPath)) {
    throw new Error(
      `No existe el archivo: ${inputPath}. Si ya tienes los fotogramas 1440×810, ejecuta "node scripts/extract-frames.mjs --sm-only".`
    );
  }

  cleanFrames(outDir);
  runFfmpeg([
    "-y",
    "-i",
    inputPath,
    "-vf",
    `fps=24,scale=${DESKTOP_WIDTH}:-2`,
    "-frames:v",
    String(FRAME_LIMIT),
    "-c:v",
    "libwebp",
    "-q:v",
    QUALITY,
    path.join(outDir, "frame_%03d.webp"),
  ]);
  assertFrameCount(outDir, `${job.dir} (escritorio)`);
}

function extractMobile(job) {
  const sourceDir = path.join(root, job.dir);
  const sourceFrames = listFrames(sourceDir);
  if (sourceFrames.length !== FRAME_LIMIT) {
    throw new Error(
      `${job.dir}: se necesitan ${FRAME_LIMIT} fotogramas base antes de derivar la variante móvil.`
    );
  }

  const outDir = path.join(sourceDir, "sm");
  cleanFrames(outDir);
  runFfmpeg([
    "-y",
    "-framerate",
    "24",
    "-start_number",
    "1",
    "-i",
    path.join(sourceDir, "frame_%03d.webp"),
    "-vf",
    `scale=${MOBILE_WIDTH}:-2`,
    "-frames:v",
    String(FRAME_LIMIT),
    "-c:v",
    "libwebp",
    "-q:v",
    QUALITY,
    path.join(outDir, "frame_%03d.webp"),
  ]);
  assertFrameCount(outDir, `${job.dir}/sm (móvil)`);
}

for (const job of jobs) {
  if (!smOnly) extractDesktop(job);
  extractMobile(job);
}

console.log(
  smOnly
    ? `Variante móvil lista: ${jobs.length * FRAME_LIMIT} fotogramas ${MOBILE_WIDTH}px.`
    : `Pipeline completo: ${jobs.length * FRAME_LIMIT} fotogramas ${DESKTOP_WIDTH}px + variante móvil ${MOBILE_WIDTH}px.`
);
