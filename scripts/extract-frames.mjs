import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";

const root = process.cwd();
const jobs = [
  { input: "ensamble.mp4", outDir: "public/frames/ensamble" },
  { input: "operacion.mp4", outDir: "public/frames/operacion" },
];

for (const job of jobs) {
  const inputPath = path.join(root, job.input);
  const outDir = path.join(root, job.outDir);
  if (!fs.existsSync(inputPath)) {
    throw new Error(`No existe el archivo: ${inputPath}`);
  }
  fs.mkdirSync(outDir, { recursive: true });

  const outPattern = path.join(outDir, "frame_%03d.webp");
  execFileSync(
    ffmpegInstaller.path,
    [
      "-y",
      "-i",
      inputPath,
      "-vf",
      // Calidad sugerida para futuras extracciones: 1920 px de ancho y -q:v 90.
      // Los .webp actuales en public/frames no se modifican al ejecutar este script.
      "fps=24,scale=1920:-1",
      "-c:v",
      "libwebp",
      "-q:v",
      "90",
      outPattern,
    ],
    { stdio: "inherit" }
  );
}