import type { CSSProperties } from "react";
import Image from "next/image";
import CentinelaCaseCard from "@/components/CentinelaCaseCard";
import CertificationTabs from "@/components/CertificationTabs";
import RevealController from "@/components/RevealController";
import ScrollFrameStage from "@/components/ScrollFrameStage";
import SectionEyebrow from "@/components/SectionEyebrow";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import {
  CERTIFICATION_SUMMARY,
  COVERAGE_MILESTONES,
  focusRing,
  monoStyle,
  PROJECTS,
  sansStyle,
  SERVICES,
  TRANSVERSAL_AXES,
} from "@/lib/site";

const heroGrid: CSSProperties = {
  backgroundImage:
    "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
  backgroundSize: "88px 88px",
  maskImage: "linear-gradient(to bottom, black, transparent 92%)",
  WebkitMaskImage: "linear-gradient(to bottom, black, transparent 92%)",
};

const ODOMETER_METRICS = [
  {
    code: "M-01",
    value: "+15",
    unit: "años",
    label: "Trayectoria técnica",
  },
  {
    code: "M-02",
    value: "02",
    unit: "sedes",
    label: "Los Ángeles · Calama",
  },
  {
    code: "M-03",
    value: "05",
    unit: "sectores",
    label: "Minería · Energía · Refinerías",
  },
] as const;

const SECTORS = [
  "Minería",
  "Celulosa y papel",
  "Energía",
  "Refinerías",
  "Procesos industriales",
] as const;

const VALUES = [
  "Talento humano como nuestro mayor patrimonio.",
  "Rapidez, seguridad y rigor en cada actuación.",
  "Innovación responsable y respeto por el entorno.",
  "Trabajo en equipo transparente y servicio al cliente.",
] as const;

const OPERATION_STAGES = [
  {
    index: "01",
    title: "Preparación",
    detail:
      "Lectura de planos, coordinación de especialidades y plan de intervención antes de movilizar recursos.",
  },
  {
    index: "02",
    title: "Ejecución",
    detail:
      "Montaje mecánico, eléctrico e instrumentación con control de calidad en cada interfaz.",
  },
  {
    index: "03",
    title: "Continuidad",
    detail:
      "Puesta en marcha, certificación y acompañamiento para sostener la operación en el tiempo.",
  },
] as const;

const DRONE_DELIVERABLES = [
  {
    index: "01",
    title: "Plan de vuelo",
    detail: "Definición de área, resolución, condiciones operacionales y coordinación en faena.",
  },
  {
    index: "02",
    title: "Captura georreferenciada",
    detail: "Fotografía y video aéreo con registro posicional para cada campaña.",
  },
  {
    index: "03",
    title: "Procesamiento técnico",
    detail: "Fotogrametría, ortomosaicos, nubes de puntos y modelos de elevación.",
  },
  {
    index: "04",
    title: "Entrega accionable",
    detail: "Topografía, cubicaciones, avance de obras e inspección de infraestructura.",
  },
] as const;

const DRONE_USES = [
  "Topografía",
  "Fotogrametría",
  "Inspección",
  "Monitoreo ambiental",
] as const;

const DRONE_FLOW = [
  { code: "01", label: "Lectura aérea" },
  { code: "02", label: "Captura" },
  { code: "03", label: "Procesamiento" },
  { code: "04", label: "Entrega accionable" },
] as const;

const SPEC_CELLS = [
  {
    code: "R-01",
    label: "Trayectoria",
    value: "+15 años",
    detail:
      "Ingeniería aplicada desde la celulosa y el papel hasta minería, energía y refinerías.",
  },
  {
    code: "R-02",
    label: "Sedes operativas",
    value: "02",
    detail: "Los Ángeles, Biobío · Calama, Antofagasta.",
  },
  {
    code: "R-03",
    label: "Certificaciones",
    value: CERTIFICATION_SUMMARY,
    detail:
      "Instalaciones eléctricas, combustibles líquidos, gas, centrales térmicas y equipos a presión DS 10.",
  },
  {
    code: "R-04",
    label: "Piping y estanques",
    value: "AC · INOX · HDPE",
    detail: "Fabricación, montaje y soldaduras calificadas en cañerías.",
  },
  {
    code: "R-05",
    label: "Gestión ambiental",
    value: "SEIA · PAS",
    detail: "DIA, EIA, permisos sectoriales, residuos, cierres y cumplimiento normativo.",
  },
  {
    code: "R-06",
    label: "Registro aéreo",
    value: "RPAS",
    detail: "Topografía, fotogrametría, inspección y monitoreo de faenas e infraestructura.",
  },
] as const;

const PROJECT_ANCHORS: Record<string, string> = {
  "01": "proyecto-centinela",
  "02": "proyecto-codelco",
  "03": "proyecto-enap",
};

const OFFICES = [
  {
    index: "01",
    name: "Casa Matriz",
    city: "Los Ángeles",
    address: "Parcela N°8, Sector El Porvenir",
    region: "Región del Biobío · Chile",
  },
  {
    index: "02",
    name: "Sucursal Norte",
    city: "Calama",
    address: "Salar de Tara 554, Villa Los Salares",
    region: "Región de Antofagasta · Chile",
  },
] as const;

const articleClass =
  "border-b border-hairline px-5 py-16 sm:px-8 lg:px-8 lg:py-24 xl:px-10";
const subSectionClass = "scroll-mt-28 border-t border-hairline pt-10 mt-10";
const linkActionClass = `inline-flex items-center gap-2 border-b border-accent-border pb-1 text-[11px] uppercase tracking-[0.2em] text-foreground transition-colors duration-150 hover:text-accent-text ${focusRing}`;

export default function Home() {
  return (
    <div
      className="flex min-h-screen flex-1 flex-col bg-background text-foreground selection:bg-accent-lime selection:text-accent-ink"
      style={sansStyle}
    >
      <RevealController />

      <a
        href="#contenido"
        className={`sr-only focus:not-sr-only focus:absolute focus:left-5 focus:top-5 focus:z-[60] focus:bg-accent-lime focus:px-4 focus:py-3 focus:text-[12px] focus:font-semibold focus:uppercase focus:tracking-[0.18em] focus:text-accent-ink ${focusRing}`}
        style={monoStyle}
      >
        Saltar al contenido
      </a>

      <SiteHeader />

      <main id="contenido" className="flex-1">
        <section
          id="inicio"
          className="relative overflow-hidden border-b border-hairline"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 70% 80% at 12% 0%, var(--hero-glow-1) 0%, var(--hero-glow-2) 45%, var(--glow-transparent) 72%)",
              }}
            />
            <div className="absolute inset-0 opacity-50" style={heroGrid} />
          </div>

          <div className="relative mx-auto grid w-full max-w-[1440px] gap-12 px-5 pb-16 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-12 lg:gap-8 lg:px-10 lg:pb-24 lg:pt-28">
            <div className="lg:col-span-8">
              <div
                className="hero-rise flex items-center gap-3"
                style={{ animationDelay: "60ms" }}
              >
                <SectionEyebrow>Quinsac Limitada · Ingeniería aplicada</SectionEyebrow>
              </div>
              <h1
                className="hero-rise mt-7 max-w-4xl text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-foreground text-balance sm:text-6xl lg:text-7xl"
                style={{ animationDelay: "130ms" }}
              >
                Precisión que se ensambla.
                <span className="block text-zinc-400">Operación que se sostiene.</span>
              </h1>
              <p
                className="hero-rise mt-7 max-w-2xl text-base leading-7 text-zinc-400 sm:text-lg sm:leading-8"
                style={{ animationDelay: "200ms" }}
              >
                <span className="text-zinc-200">El talento es nuestro Patrimonio.</span> Desde
                hace más de 15 años integramos ingeniería, consultoría ambiental, tecnología
                aplicada y montaje industrial para minería, celulosa, energía y refinerías.
              </p>
              <div
                className="hero-rise mt-9 flex flex-wrap items-center gap-4"
                style={{ animationDelay: "270ms" }}
              >
                <a
                  href="#recorrido"
                  className={`pressable inline-flex h-11 items-center justify-center gap-3 bg-accent-lime px-5 text-[12px] font-semibold uppercase tracking-[0.2em] text-accent-ink hover:bg-accent-lime-hover ${focusRing}`}
                  style={monoStyle}
                >
                  Recorrer el proceso
                  <span aria-hidden="true">↓</span>
                </a>
                <a
                  href="#contacto"
                  className={`pressable inline-flex h-11 items-center justify-center border border-hairline-strong bg-surface px-5 text-[12px] uppercase tracking-[0.2em] text-zinc-200 hover:border-hairline-stronger hover:bg-surface-elevated ${focusRing}`}
                  style={monoStyle}
                >
                  Cotizar proyecto
                </a>
              </div>
            </div>

            <aside
              className="hero-rise self-end lg:col-span-4"
              aria-label="Ficha del recorrido visual"
              style={{ animationDelay: "340ms" }}
            >
              <dl className="grid grid-cols-3 border border-hairline bg-surface-80 backdrop-blur-sm">
                <div className="border-r border-hairline p-4 sm:p-5">
                  <dt
                    className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                    style={monoStyle}
                  >
                    Secuencias
                  </dt>
                  <dd className="mt-2 text-2xl font-semibold tracking-tight text-zinc-100">
                    02
                  </dd>
                </div>
                <div className="border-r border-hairline p-4 sm:p-5">
                  <dt
                    className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                    style={monoStyle}
                  >
                    Fotogramas
                  </dt>
                  <dd className="mt-2 text-2xl font-semibold tracking-tight text-zinc-100">
                    096
                  </dd>
                </div>
                <div className="p-4 sm:p-5">
                  <dt
                    className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                    style={monoStyle}
                  >
                    Relevo
                  </dt>
                  <dd className="mt-2 text-2xl font-semibold tracking-tight text-zinc-100">
                    α
                  </dd>
                </div>
              </dl>
              <p
                className="mt-3 text-[10px] uppercase tracking-[0.22em] text-zinc-500"
                style={monoStyle}
              >
                Scroll · Ensamble (001–096) → Relevo → Operación (001–096)
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-px border border-hairline bg-hairline">
                <div className="bg-surface-80 p-4 backdrop-blur-sm">
                  <dt
                    className="text-[10px] uppercase tracking-[0.2em] text-zinc-500"
                    style={monoStyle}
                  >
                    Casa matriz
                  </dt>
                  <dd className="mt-1.5 text-[13px] text-zinc-300">Los Ángeles · Biobío</dd>
                </div>
                <div className="bg-surface-80 p-4 backdrop-blur-sm">
                  <dt
                    className="text-[10px] uppercase tracking-[0.2em] text-zinc-500"
                    style={monoStyle}
                  >
                    Sucursal
                  </dt>
                  <dd className="mt-1.5 text-[13px] text-zinc-300">Calama · Antofagasta</dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>

        <section
          id="recorrido"
          data-stage-scroll
          className="relative overflow-x-clip border-b border-hairline bg-background"
        >
          {/* Marco editorial: acompaña el relevo 01 → 02 con desplazamiento GPU. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 hidden lg:block"
          >
            <div className="sticky top-16 mx-auto h-[calc(100svh-4rem)] w-full max-w-[1440px] px-4 py-4">
              <div className="stage-split-frame-ensamble absolute inset-4 border border-hairline">
                <span className="absolute -top-px left-0 h-px w-16 bg-accent-lime" />
                <span className="absolute left-3 top-3 h-1.5 w-1.5 bg-accent-lime" />
              </div>
              <div className="stage-split-frame-operacion absolute inset-4 border border-hairline">
                <span className="absolute -top-px right-0 h-px w-16 bg-accent-lime" />
                <span className="absolute bottom-3 right-3 h-1.5 w-1.5 bg-accent-lime" />
              </div>
              <div className="stage-sweep absolute inset-4" aria-hidden="true">
                <div className="stage-sweep-beam" />
              </div>
              <div className="stage-trail" aria-hidden="true">
                <div className="stage-trail-edge" />
              </div>
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-[1440px] lg:grid-cols-12">
            <div className="stage-editorial-col order-2 min-w-0 lg:col-span-5">
              {/* Telemetría sobria: odómetros de empresa */}
              <div
                className="border-b border-hairline bg-surface-45 px-5 py-6 sm:px-8 lg:px-8 lg:py-7 xl:px-10"
                data-reveal
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className="text-[10px] uppercase tracking-[0.26em] text-zinc-400"
                    style={monoStyle}
                  >
                    Telemetría operativa
                  </p>
                  <p
                    className="text-[10px] uppercase tracking-[0.2em] text-zinc-600"
                    style={monoStyle}
                  >
                    Lectura por capítulos · 04
                  </p>
                </div>
                <dl className="mt-4 grid grid-cols-3 border border-hairline bg-background">
                  {ODOMETER_METRICS.map((metric, index) => (
                    <div
                      key={metric.code}
                      className={`p-3.5 sm:p-4 ${
                        index < ODOMETER_METRICS.length - 1
                          ? "border-r border-hairline"
                          : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[9px] uppercase tracking-[0.2em] text-zinc-600"
                          style={monoStyle}
                        >
                          {metric.code}
                        </span>
                        <span
                          className="text-[9px] uppercase tracking-[0.16em] text-zinc-600"
                          style={monoStyle}
                        >
                          {metric.unit}
                        </span>
                      </div>
                      <dd
                        className="mt-3 text-3xl font-semibold leading-none tracking-tight text-zinc-100 tabular-nums sm:text-[2rem]"
                        style={monoStyle}
                      >
                        {metric.value}
                      </dd>
                      <dt
                        className="mt-2.5 text-[9px] uppercase leading-4 tracking-[0.16em] text-zinc-500"
                        style={monoStyle}
                      >
                        {metric.label}
                      </dt>
                      <div aria-hidden="true" className="mt-3 flex items-center gap-1">
                        {Array.from({ length: 7 }).map((_, tick) => (
                          <span
                            key={tick}
                            className={`h-1 w-1 ${
                              tick === 0 ? "bg-accent-lime" : "bg-hairline-strong"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </dl>

                <div
                  aria-hidden="true"
                  className="stage-mode relative mt-4 grid grid-cols-2 overflow-hidden border border-hairline bg-background"
                >
                  <span
                    className="stage-mode-ensamble px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-zinc-100"
                    style={monoStyle}
                  >
                    01 · Ensamble
                  </span>
                  <span
                    className="stage-mode-operacion px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-zinc-500"
                    style={monoStyle}
                  >
                    02 · Operación
                  </span>
                  <span className="stage-mode-indicator pointer-events-none absolute bottom-0 left-0 h-px w-1/2 bg-accent-lime" />
                </div>
              </div>

              {/* 01 · Ensamble */}
              <article id="ensamble" className={`${articleClass} scroll-mt-24`}>
                <div data-reveal>
                  <div className="flex items-center justify-between gap-4">
                    <SectionEyebrow>01 · Ensamble</SectionEyebrow>
                    <span
                      className="text-[10px] uppercase tracking-[0.2em] text-zinc-600"
                      style={monoStyle}
                    >
                      Cap. 01 / 04
                    </span>
                  </div>
                  <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.02em] text-foreground text-balance sm:text-[2.35rem]">
                    Talento e ingeniería al servicio de la operación.
                  </h2>
                  <p className="mt-5 text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
                    Quinsac Limitada es una empresa de servicios integrales con más de 15 años de
                    trayectoria. Nacimos en la industria de la celulosa y el papel, y hoy
                    acompañamos proyectos en minería, metalurgia, energía, refinerías y procesos
                    industriales.
                  </p>
                  <p className="mt-4 text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
                    Intervenimos en todas las etapas: desde la conceptualización y los estudios
                    previos hasta la inspección durante la construcción, la puesta en marcha y la
                    continuidad operativa.
                  </p>
                </div>

                <div id="nosotros" className="scroll-mt-28">
                  <p
                    className="mt-6 text-[10px] uppercase leading-5 tracking-[0.22em] text-zinc-500"
                    style={monoStyle}
                  >
                    Sectores de experiencia
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                    {SECTORS.map((sector) => (
                      <li
                        key={sector}
                        className="flex items-center gap-2 text-[11px] text-zinc-300"
                        style={monoStyle}
                      >
                        <span aria-hidden="true" className="h-1 w-1 bg-accent-lime" />
                        {sector}
                      </li>
                    ))}
                  </ul>

                  <div
                    className="mt-8 grid gap-px overflow-hidden border border-hairline bg-hairline sm:grid-cols-2"
                    data-reveal
                  >
                    <div className="bg-surface p-5">
                      <h3
                        className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                        style={monoStyle}
                      >
                        Misión
                      </h3>
                      <p className="mt-3 text-[13px] leading-6 text-zinc-300">
                        Prestar servicios garantizados con altos niveles de calidad, seguridad y
                        competitividad, construyendo relaciones de confianza desde los estudios
                        previos hasta la puesta en marcha.
                      </p>
                    </div>
                    <div className="bg-surface p-5">
                      <h3
                        className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                        style={monoStyle}
                      >
                        Visión
                      </h3>
                      <p className="mt-3 text-[13px] leading-6 text-zinc-300">
                        Ser la mejor alternativa en ingeniería, consultoría y gestión ambiental,
                        ofreciendo soluciones innovadoras y sustentables con precios competitivos.
                      </p>
                    </div>
                    <div className="bg-surface p-5">
                      <h3
                        className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                        style={monoStyle}
                      >
                        Valores
                      </h3>
                      <ul className="mt-3 space-y-2">
                        {VALUES.map((value) => (
                          <li
                            key={value}
                            className="flex gap-2.5 text-[13px] leading-5 text-zinc-300"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-[7px] h-1 w-1 shrink-0 bg-accent-lime"
                            />
                            {value}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-surface p-5">
                      <h3
                        className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                        style={monoStyle}
                      >
                        Política integrada
                      </h3>
                      <p className="mt-3 text-[13px] leading-6 text-zinc-300">
                        Operamos con un compromiso integrado de calidad, seguridad y salud
                        ocupacional. Promovemos la mejora continua, la reducción del impacto
                        ambiental y el cumplimiento estricto de los requisitos legales y
                        regulatorios.
                      </p>
                    </div>
                  </div>
                </div>
              </article>

              {/* 02 · Operación */}
              <article id="operacion" className={`${articleClass} scroll-mt-24`}>
                <div data-reveal>
                  <div className="flex items-center justify-between gap-4">
                    <SectionEyebrow>02 · Operación</SectionEyebrow>
                    <span
                      className="text-[10px] uppercase tracking-[0.2em] text-zinc-600"
                      style={monoStyle}
                    >
                      Cap. 02 / 04
                    </span>
                  </div>
                  <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.02em] text-foreground text-balance sm:text-[2.35rem]">
                    Del ensamble a la operación continua.
                  </h2>
                  <p className="mt-5 text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
                    El registro visual resume nuestro método: preparar cada secuencia, intervenir
                    con precisión y devolver la faena a marcha. El mismo estándar aplica en
                    mantención, montaje y puesta en marcha.
                  </p>
                </div>

                <div
                  className="mt-8 overflow-hidden border border-hairline bg-surface"
                  data-reveal
                >
                  <div className="flex items-center justify-between gap-4 border-b border-hairline px-5 py-3">
                    <p
                      className="text-[10px] uppercase tracking-[0.24em] text-zinc-400"
                      style={monoStyle}
                    >
                      Secuencia operativa
                    </p>
                    <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent-lime" />
                  </div>
                  <ol className="divide-y divide-hairline">
                    {OPERATION_STAGES.map((stage) => (
                      <li
                        key={stage.index}
                        className="grid gap-2 px-5 py-5 sm:grid-cols-[6.5rem_1fr] sm:gap-5"
                      >
                        <p
                          className="text-[10px] uppercase tracking-[0.22em] text-zinc-500"
                          style={monoStyle}
                        >
                          {stage.index} · {stage.title}
                        </p>
                        <p className="text-[13px] leading-6 text-zinc-300">{stage.detail}</p>
                      </li>
                    ))}
                  </ol>
                </div>

                <p
                  className="mt-5 text-[10px] uppercase leading-5 tracking-[0.2em] text-zinc-500"
                  style={monoStyle}
                >
                  Secuencia · Ensamble 001–096 → Relevo → Operación 001–096
                </p>
              </article>

              {/* 03 · Alcances */}
              <article id="alcances" className={`${articleClass} scroll-mt-24`}>
                <div data-reveal>
                  <div className="flex items-center justify-between gap-4">
                    <SectionEyebrow>03 · Alcances</SectionEyebrow>
                    <span
                      className="text-[10px] uppercase tracking-[0.2em] text-zinc-600"
                      style={monoStyle}
                    >
                      Cap. 03 / 04
                    </span>
                  </div>
                  <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.02em] text-foreground text-balance sm:text-[2.35rem]">
                    Capacidades para cada etapa del proyecto.
                  </h2>
                  <p className="mt-5 text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
                    Soluciones integrales para proyectos industriales y ambientales, desde los
                    estudios previos hasta la ejecución, la certificación y el cierre.
                  </p>
                </div>

                {/* Servicios */}
                <section id="servicios" className={subSectionClass}>
                  <div className="flex items-end justify-between gap-4" data-reveal>
                    <div>
                      <p
                        className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                        style={monoStyle}
                      >
                        Servicios
                      </p>
                      <h3 className="mt-2 text-xl font-semibold tracking-[-0.01em] text-foreground">
                        Cuatro frentes, una misma disciplina técnica.
                      </h3>
                    </div>
                    <span
                      aria-hidden="true"
                      className="mb-1 hidden h-1.5 w-1.5 shrink-0 bg-accent-lime sm:block"
                    />
                  </div>

                  <ol className="mt-6 grid gap-px overflow-hidden border border-hairline bg-hairline">
                    {SERVICES.map((service) => (
                      <li
                        key={service.index}
                        data-reveal
                        className="capability-card group relative bg-surface p-5 sm:p-6"
                      >
                        <p
                          className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                          style={monoStyle}
                        >
                          {service.index} · Servicio
                        </p>
                        <h4 className="mt-3 text-base font-semibold tracking-[-0.01em] text-foreground">
                          {service.title}
                        </h4>
                        <p className="mt-2 text-[13px] leading-6 text-zinc-400">
                          {service.description}
                        </p>
                        <ul className="mt-4 space-y-2 border-t border-hairline pt-4">
                          {service.items.map((item) => (
                            <li
                              key={item}
                              className="flex gap-2.5 text-[13px] leading-5 text-zinc-300"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-[7px] h-1 w-1 shrink-0 bg-accent-lime"
                              />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ol>

                  <div className="border border-t-0 border-hairline bg-surface">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-5 py-3">
                      <span
                        className="text-[10px] uppercase tracking-[0.24em] text-zinc-300"
                        style={monoStyle}
                      >
                        Capacidades transversales
                      </span>
                      <span
                        className="text-[10px] uppercase tracking-[0.18em] text-zinc-600"
                        style={monoStyle}
                      >
                        Ejes 02
                      </span>
                    </div>
                    <div className="grid gap-px bg-hairline sm:grid-cols-2">
                      {TRANSVERSAL_AXES.map((axis) => (
                        <div key={axis.index} className="transversal-axis relative bg-surface p-5">
                          <p
                            className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-zinc-500"
                            style={monoStyle}
                          >
                            <span aria-hidden="true" className="text-accent-text">
                              {axis.index}
                            </span>
                            {axis.label}
                          </p>
                          <ul className="mt-4 space-y-2">
                            {axis.items.map((item) => (
                              <li
                                key={item}
                                className="flex gap-2.5 text-[12px] leading-5 text-zinc-300"
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-[7px] h-1 w-1 shrink-0 border border-hairline-strong"
                                />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  <a
                    href="#contacto"
                    className={`mt-6 inline-flex h-10 items-center justify-center gap-2 border border-hairline-strong bg-surface px-4 text-[11px] uppercase tracking-[0.2em] text-zinc-200 transition-colors duration-150 hover:border-hairline-stronger hover:bg-surface-elevated ${focusRing}`}
                    style={monoStyle}
                  >
                    Solicitar propuesta
                    <span aria-hidden="true">→</span>
                  </a>
                </section>

                {/* Dron */}
                <section id="dron" className={subSectionClass}>
                  <div data-reveal>
                    <p
                      className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                      style={monoStyle}
                    >
                      Propuesta técnica con drones
                    </p>
                    <h3 className="mt-2 text-xl font-semibold tracking-[-0.01em] text-foreground">
                      Lectura aérea para decisiones en terreno.
                    </h3>
                    <p className="mt-4 text-[13px] leading-6 text-zinc-400 sm:text-sm sm:leading-6">
                      Levantamos información geométrica y visual de faenas, infraestructura y
                      entorno con equipos RPAS. Convertimos el registro aéreo en datos verificables
                      para ingeniería, supervisión y gestión ambiental.
                    </p>
                  </div>

                  <ol
                    className="mt-6 grid gap-px overflow-hidden border border-hairline bg-hairline sm:grid-cols-2"
                    data-reveal
                  >
                    {DRONE_DELIVERABLES.map((deliverable) => (
                      <li key={deliverable.index} className="bg-surface p-5">
                        <p
                          className="text-[10px] uppercase tracking-[0.26em] text-zinc-500"
                          style={monoStyle}
                        >
                          {deliverable.index}
                        </p>
                        <h4 className="mt-2.5 text-sm font-semibold tracking-[-0.01em] text-foreground">
                          {deliverable.title}
                        </h4>
                        <p className="mt-2 text-[12px] leading-5 text-zinc-400">
                          {deliverable.detail}
                        </p>
                      </li>
                    ))}
                  </ol>

                  <div
                    data-reveal
                    className="border border-t-0 border-hairline bg-surface px-5 py-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                        style={monoStyle}
                      >
                        Flujo de lectura aérea
                      </p>
                      <p
                        className="text-[10px] uppercase tracking-[0.18em] text-zinc-600"
                        style={monoStyle}
                      >
                        RPAS → dato accionable
                      </p>
                    </div>

                    <svg
                      role="img"
                      aria-label="Esquema de flujo en cuatro etapas: lectura aérea, captura, procesamiento y entrega accionable."
                      viewBox="0 0 400 64"
                      className="mt-4 h-auto w-full"
                      fill="none"
                    >
                      <line
                        x1="50"
                        y1="32"
                        x2="366"
                        y2="32"
                        stroke="var(--hairline-stronger)"
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                      />
                      {[50, 150, 250, 350].map((x, index) => (
                        <circle
                          key={x}
                          cx={x}
                          cy="32"
                          r={index === 3 ? 5 : 4}
                          fill="var(--surface)"
                          stroke={
                            index === 3 ? "var(--accent-border)" : "var(--hairline-stronger)"
                          }
                          strokeWidth="1"
                          vectorEffect="non-scaling-stroke"
                        />
                      ))}
                      <circle cx="350" cy="32" r="1.5" fill="var(--accent-text)" />
                      <path
                        d="M358 26 L366 32 L358 38"
                        stroke="var(--accent-border)"
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>

                    <ol className="mt-2 grid grid-cols-4 gap-2 text-center">
                      {DRONE_FLOW.map((stage) => (
                        <li key={stage.code} className="min-w-0">
                          <p
                            className="text-[9px] uppercase tracking-[0.18em] text-zinc-500"
                            style={monoStyle}
                          >
                            {stage.code}
                          </p>
                          <p className="mt-1 text-[10px] leading-4 text-zinc-300 sm:text-[11px]">
                            {stage.label}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-2 border border-t-0 border-hairline bg-surface px-5 py-4">
                    {DRONE_USES.map((use) => (
                      <span
                        key={use}
                        className="text-[10px] uppercase tracking-[0.18em] text-zinc-500"
                        style={monoStyle}
                      >
                        {use}
                      </span>
                    ))}
                  </div>

                  <a href="#contacto" className={`mt-6 ${linkActionClass}`} style={monoStyle}>
                    Evaluar levantamiento aéreo
                    <span aria-hidden="true">→</span>
                  </a>
                </section>

                {/* Proyectos */}
                <section id="proyectos" className={subSectionClass}>
                  <div data-reveal>
                    <p
                      className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                      style={monoStyle}
                    >
                      Proyectos
                    </p>
                    <h3 className="mt-2 text-xl font-semibold tracking-[-0.01em] text-foreground">
                      Experiencia desplegada en faena.
                    </h3>
                    <p className="mt-4 text-[13px] leading-6 text-zinc-400 sm:text-sm sm:leading-6">
                      Casos ejecutados junto a operaciones de minería, refinería y procesos
                      industriales en el norte y sur de Chile.
                    </p>
                  </div>

                  <div className="mt-6 grid gap-4">
                    {PROJECTS.map((project, index) =>
                      project.index === "01" ? (
                        <CentinelaCaseCard key={project.index} project={project} index={index} />
                      ) : (
                        <article
                          key={project.index}
                          id={PROJECT_ANCHORS[project.index]}
                          data-reveal
                          className="project-card group scroll-mt-28 overflow-hidden border border-hairline bg-surface"
                          style={{ transitionDelay: `${index * 70}ms` }}
                        >
                          <div className="relative aspect-[16/9] overflow-hidden border-b border-hairline bg-surface-deep">
                            <Image
                              src={project.image}
                              alt={project.alt}
                              fill
                              sizes="(min-width: 1024px) 40vw, 100vw"
                              className="project-image object-cover"
                            />
                            <span
                              className="absolute left-4 top-4 border border-hairline-badge bg-surface-80 px-2.5 py-1 text-[10px] uppercase tracking-[0.22em] text-zinc-200 backdrop-blur-sm"
                              style={monoStyle}
                            >
                              Caso {project.index}
                            </span>
                          </div>
                          <div className="p-5">
                            <p
                              className="text-[10px] uppercase tracking-[0.22em] text-zinc-500"
                              style={monoStyle}
                            >
                              {project.location}
                            </p>
                            <h4 className="mt-2 text-lg font-semibold tracking-[-0.01em] text-foreground">
                              {project.client}
                            </h4>
                            <p className="mt-2 text-[13px] font-medium leading-6 text-zinc-300">
                              {project.scope}
                            </p>
                            <p className="mt-0.5 text-[13px] leading-6 text-zinc-500">
                              {project.detail}
                            </p>
                            <p
                              className="mt-4 border-t border-hairline pt-3 text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                              style={monoStyle}
                            >
                              <span
                                aria-hidden="true"
                                className="mr-2 inline-block h-1 w-1 align-middle bg-accent-lime"
                              />
                              {project.sector}
                            </p>
                          </div>
                        </article>
                      ),
                    )}
                  </div>

                  <p
                    className="mt-5 text-[10px] uppercase leading-5 tracking-[0.2em] text-zinc-500"
                    style={monoStyle}
                  >
                    Minería · Celulosa y papel · Energía · Refinerías · Procesos industriales
                  </p>
                </section>

                {/* Especificaciones */}
                <section id="especificaciones" className={subSectionClass}>
                  <div data-reveal>
                    <p
                      className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                      style={monoStyle}
                    >
                      Especificaciones
                    </p>
                    <h3 className="mt-2 text-xl font-semibold tracking-[-0.01em] text-foreground">
                      Ficha técnica de hardware y capacidades.
                    </h3>
                  </div>

                  <dl
                    className="mt-6 grid gap-px overflow-hidden border border-hairline bg-hairline sm:grid-cols-2"
                    data-reveal
                  >
                    {SPEC_CELLS.map((cell) => (
                      <div key={cell.label} className="flex flex-col bg-surface p-5">
                        <div className="flex items-center justify-between gap-3">
                          <dt
                            className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-zinc-500"
                            style={monoStyle}
                          >
                            <span
                              aria-hidden="true"
                              className="h-1 w-1 shrink-0 bg-accent-lime"
                            />
                            {cell.label}
                          </dt>
                          <span
                            className="text-[9px] uppercase tracking-[0.2em] text-zinc-600"
                            style={monoStyle}
                          >
                            {cell.code}
                          </span>
                        </div>
                        {cell.code === "R-03" ? (
                          <dd className="mt-3 flex flex-1 flex-col">
                            <CertificationTabs />
                          </dd>
                        ) : (
                          <>
                            <dd className="mt-3 text-lg font-semibold leading-snug tracking-[-0.01em] text-foreground">
                              {cell.value}
                            </dd>
                            <dd className="mt-3 border-t border-hairline pt-3 text-[12px] leading-5 text-zinc-400">
                              {cell.detail}
                            </dd>
                          </>
                        )}
                      </div>
                    ))}
                  </dl>
                </section>
              </article>

              {/* 04 · Contacto */}
              <article id="contacto" className={`${articleClass} scroll-mt-24`}>
                <div data-reveal>
                  <div className="flex items-center justify-between gap-4">
                    <SectionEyebrow>04 · Contacto</SectionEyebrow>
                    <span
                      className="text-[10px] uppercase tracking-[0.2em] text-zinc-600"
                      style={monoStyle}
                    >
                      Cap. 04 / 04
                    </span>
                  </div>
                  <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.02em] text-foreground text-balance sm:text-[2.35rem]">
                    Dos sedes, presencia de Biobío al norte grande.
                  </h2>
                  <p className="mt-5 text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
                    Desde Los Ángeles y Calama acompañamos proyectos industriales y ambientales con
                    equipos locales y una misma forma de trabajar.
                  </p>
                </div>

                <div id="cobertura" className="scroll-mt-28">
                  <div
                    className="mt-8 grid gap-px overflow-hidden border border-hairline bg-hairline sm:grid-cols-2"
                    data-reveal
                  >
                    {OFFICES.map((office) => (
                      <div key={office.index} className="bg-surface p-5">
                        <div className="flex items-center justify-between gap-4">
                          <p
                            className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                            style={monoStyle}
                          >
                            {office.name}
                          </p>
                          <span
                            className="text-[10px] uppercase tracking-[0.2em] text-zinc-500"
                            style={monoStyle}
                          >
                            {office.index}
                          </span>
                        </div>
                        <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-foreground">
                          {office.city}
                        </h3>
                        <address className="mt-3 not-italic">
                          <p className="text-[13px] leading-6 text-zinc-300">
                            {office.address}
                          </p>
                          <p className="mt-1 text-[13px] leading-6 text-zinc-500">
                            {office.region}
                          </p>
                        </address>
                      </div>
                    ))}
                  </div>

                  <nav
                    aria-label="Hitos de cobertura Norte-Sur"
                    className="mt-4 border border-hairline bg-surface"
                    data-reveal
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-5 py-3">
                      <p
                        className="text-[10px] uppercase tracking-[0.24em] text-zinc-300"
                        style={monoStyle}
                      >
                        Hitos Norte-Sur
                      </p>
                      <p
                        className="text-[10px] uppercase tracking-[0.18em] text-zinc-600"
                        style={monoStyle}
                      >
                        Cobertura operativa
                      </p>
                    </div>
                    <ol className="grid gap-px bg-hairline sm:grid-cols-3">
                      {COVERAGE_MILESTONES.map((milestone) => (
                        <li key={milestone.index} className="flex flex-col bg-surface p-4">
                          <div className="flex items-center justify-between gap-3">
                            <span
                              className="text-[9px] uppercase tracking-[0.2em] text-zinc-600"
                              style={monoStyle}
                            >
                              {milestone.index}
                            </span>
                            <span
                              className="text-[10px] uppercase tracking-[0.18em] text-zinc-500"
                              style={monoStyle}
                            >
                              {milestone.tag}
                            </span>
                          </div>
                          <p className="mt-2 text-[13px] font-medium leading-5 text-zinc-200">
                            {milestone.place}
                          </p>
                          <a
                            href={milestone.href}
                            className={`mt-3 inline-flex min-h-11 items-center gap-2 self-start border-b border-hairline-strong pb-1 text-[10px] uppercase tracking-[0.18em] text-foreground transition-colors duration-150 hover:border-accent-border hover:text-accent-text ${focusRing}`}
                            style={monoStyle}
                          >
                            {milestone.linkLabel}
                            <span aria-hidden="true">→</span>
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>

                  <p
                    className="mt-4 text-[10px] uppercase tracking-[0.2em] text-zinc-500"
                    style={monoStyle}
                  >
                    Base operativa · Biobío ↔ Antofagasta
                  </p>
                </div>

                <div
                  className="mt-8 border border-hairline bg-surface-90 p-5 sm:p-6"
                  data-reveal
                >
                  <p
                    className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                    style={monoStyle}
                  >
                    Contacto directo
                  </p>
                  <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.02em] text-foreground">
                    Conversemos tu próximo proyecto.
                  </h3>
                  <p className="mt-3 text-[13px] leading-6 text-zinc-400 sm:text-sm sm:leading-6">
                    Cuéntanos tu desafío y te responderemos desde nuestra sede en Los Ángeles o
                    Calama.
                  </p>

                  <dl className="mt-6 space-y-4">
                    <div>
                      <dt
                        className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                        style={monoStyle}
                      >
                        Correo
                      </dt>
                      <dd className="mt-1.5">
                        <a
                          href="mailto:contacto@quinsac.cl"
                          className={`text-base font-medium text-zinc-100 underline decoration-hairline-subtle underline-offset-4 transition-colors duration-150 hover:text-accent-text hover:decoration-accent-text sm:text-lg ${focusRing}`}
                        >
                          contacto@quinsac.cl
                        </a>
                      </dd>
                    </div>

                    <div>
                      <dt
                        className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                        style={monoStyle}
                      >
                        Teléfonos
                      </dt>
                      <dd className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-zinc-300">
                        <a
                          href="tel:96950030"
                          className={`transition-colors duration-150 hover:text-foreground ${focusRing}`}
                        >
                          9695 0030
                        </a>
                        <span aria-hidden="true" className="text-zinc-600">
                          /
                        </span>
                        <a
                          href="tel:71382007"
                          className={`transition-colors duration-150 hover:text-foreground ${focusRing}`}
                        >
                          7138 2007
                        </a>
                      </dd>
                    </div>

                    <div>
                      <dt
                        className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                        style={monoStyle}
                      >
                        Web
                      </dt>
                      <dd className="mt-1.5">
                        <a
                          href="https://www.quinsac.cl"
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-sm text-zinc-300 transition-colors duration-150 hover:text-foreground ${focusRing}`}
                        >
                          www.quinsac.cl
                        </a>
                      </dd>
                    </div>
                  </dl>

                  <a
                    href="mailto:contacto@quinsac.cl?subject=Cotizaci%C3%B3n%20de%20proyecto%20-%20Quinsac"
                    className={`pressable mt-7 flex h-12 items-center justify-center gap-3 bg-accent-lime px-5 text-[12px] font-semibold uppercase tracking-[0.2em] text-accent-ink hover:bg-accent-lime-hover ${focusRing}`}
                    style={monoStyle}
                  >
                    Cotizar proyecto
                    <span aria-hidden="true">↗</span>
                  </a>
                  <p
                    className="mt-4 text-[10px] uppercase leading-5 tracking-[0.2em] text-zinc-500"
                    style={monoStyle}
                  >
                    Respuesta directa · Los Ángeles / Calama
                  </p>
                </div>
              </article>
            </div>

            {/* Columna del registro aéreo: se mantiene sticky y se invierte en 02 · Operación */}
            <ScrollFrameStage
              id="registro-visual"
              className="stage-visual-panel order-1 lg:col-span-7"
            />
          </div>
        </section>

        {/* Franja compacta de especificaciones y capacidades */}
        <section
          aria-label="Franja de especificaciones y capacidades"
          className="border-b border-hairline bg-background"
        >
          <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            <div
              className="flex flex-wrap items-end justify-between gap-3"
              data-reveal
            >
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.26em] text-zinc-500"
                  style={monoStyle}
                >
                  Franja técnica
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Resumen de capacidades para evaluación rápida.
                </p>
              </div>
              <a
                href="#especificaciones"
                className={linkActionClass}
                style={monoStyle}
              >
                Ver ficha completa
                <span aria-hidden="true">→</span>
              </a>
            </div>

            <dl
              className="mt-5 grid grid-cols-2 gap-px overflow-hidden border border-hairline bg-hairline md:grid-cols-3 lg:grid-cols-6"
              data-reveal
            >
              {SPEC_CELLS.map((cell) => (
                <div key={cell.label} className="bg-surface px-4 py-4">
                  <dt
                    className="text-[9px] uppercase leading-4 tracking-[0.2em] text-zinc-500"
                    style={monoStyle}
                  >
                    {cell.label}
                  </dt>
                  <dd
                    className="mt-2 text-[12px] font-semibold leading-5 tracking-[-0.01em] text-zinc-100"
                    style={monoStyle}
                  >
                    {cell.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Bloque de contacto / CTA al cierre */}
        <section
          id="cierre"
          aria-labelledby="cierre-titulo"
          className="relative overflow-hidden border-b border-hairline bg-background"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 55% 80% at 92% 100%, var(--hero-glow-close) 0%, var(--hero-glow-mid) 45%, var(--glow-transparent) 72%)",
            }}
          />
          <div className="relative mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:items-end lg:gap-8 lg:px-10 lg:py-24">
            <div className="lg:col-span-7" data-reveal>
              <SectionEyebrow>Cierre · Siguiente capítulo</SectionEyebrow>
              <h2
                id="cierre-titulo"
                className="mt-5 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.02em] text-foreground text-balance sm:text-4xl"
              >
                ¿Listo para el siguiente capítulo de tu operación?
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
                Cuéntanos tu desafío y coordinemos una evaluación técnica desde nuestra sede en
                Los Ángeles o Calama.
              </p>
            </div>

            <div
              className="lg:col-span-5"
              data-reveal
              style={{ transitionDelay: "80ms" }}
            >
              <a
                href="mailto:contacto@quinsac.cl?subject=Cotizaci%C3%B3n%20de%20proyecto%20-%20Quinsac"
                className={`pressable flex h-12 items-center justify-center gap-3 bg-accent-lime px-5 text-[12px] font-semibold uppercase tracking-[0.2em] text-accent-ink hover:bg-accent-lime-hover ${focusRing}`}
                style={monoStyle}
              >
                Cotizar proyecto
                <span aria-hidden="true">↗</span>
              </a>
              <div className="mt-3 grid gap-px overflow-hidden border border-hairline bg-hairline sm:grid-cols-2">
                <a
                  href="mailto:contacto@quinsac.cl"
                  className={`bg-surface px-4 py-3 text-sm text-zinc-300 transition-colors duration-150 hover:text-accent-text ${focusRing}`}
                >
                  contacto@quinsac.cl
                </a>
                <a
                  href="tel:96950030"
                  className={`bg-surface px-4 py-3 text-sm text-zinc-300 transition-colors duration-150 hover:text-foreground ${focusRing}`}
                  style={monoStyle}
                >
                  9695 0030
                </a>
              </div>
              <p
                className="mt-4 text-[10px] uppercase leading-5 tracking-[0.2em] text-zinc-500"
                style={monoStyle}
              >
                Los Ángeles · Biobío / Calama · Antofagasta
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
