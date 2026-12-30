import type { CSSProperties } from "react";

export const SANS_FONT =
  "var(--font-inter), Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
export const MONO_FONT =
  "var(--font-jetbrains-mono), 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export const sansStyle: CSSProperties = { fontFamily: SANS_FONT };
export const monoStyle: CSSProperties = { fontFamily: MONO_FONT };

export const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-border";

export const NAV_LINKS = [
  { href: "#ensamble", label: "Ensamble" },
  { href: "#operacion", label: "Operación" },
  { href: "#dron", label: "Dron" },
  { href: "#servicios", label: "Servicios" },
  { href: "#especificaciones", label: "Especificaciones" },
  { href: "#contacto", label: "Contacto" },
] as const;

export const FOOTER_NAV_LINKS = [
  { href: "#inicio", label: "Inicio" },
  { href: "#ensamble", label: "Ensamble" },
  { href: "#operacion", label: "Operación" },
  { href: "#dron", label: "Dron" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#servicios", label: "Servicios" },
  { href: "#proyectos", label: "Proyectos" },
  { href: "#especificaciones", label: "Especificaciones" },
  { href: "#cobertura", label: "Cobertura" },
  { href: "#contacto", label: "Contacto" },
] as const;

export const SERVICES = [
  {
    index: "01",
    title: "Consultoría y Gestión Ambiental",
    description:
      "Estudios, permisos y cumplimiento normativo para decisiones técnicas sustentables.",
    items: [
      "DIA, EIA y análisis de pertinencia SEIA",
      "Permisos sectoriales (PAS) y gestión de residuos",
      "Auditoría ambiental, planes de cierre y relaciones comunitarias",
    ],
  },
  {
    index: "02",
    title: "Ingeniería y Gerenciamiento",
    description:
      "Del concepto a la puesta en marcha, con control técnico y económico de cada etapa.",
    items: [
      "Ingeniería conceptual, básica y de detalles",
      "Estimación de costos, planificación y licitación de obra",
      "Administración integral de proyectos e inspección técnica (ITO)",
    ],
  },
  {
    index: "03",
    title: "Soluciones Aéreas con Drones",
    description:
      "Datos aéreos oportunos para inspección, topografía y monitoreo de faenas.",
    items: [
      "Topografía y fotogrametría de precisión",
      "Inspección y seguimiento de obras e infraestructura",
      "Monitoreo ambiental, seguridad y registro audiovisual",
    ],
  },
  {
    index: "04",
    title: "Construcción y Montaje Industrial",
    description:
      "Ejecución mecánica, eléctrica y de instrumentación con estándares certificados.",
    items: [
      "Montaje de equipos, estanques y piping acero carbono, inoxidable y HDPE",
      "Obras eléctricas, salas eléctricas, subestaciones e instrumentación",
      "Inspección y certificación TE1, TC4, TC6, TC7 y TC5",
    ],
  },
] as const;

export const TRANSVERSAL_CAPABILITIES = [
  "Auditorías técnicas",
  "Ingeniería de costos",
  "Análisis de riesgos operacionales",
  "Gestión de procesos y mejora continua",
  "I + D + i",
  "Mantención industrial",
] as const;

export const TRANSVERSAL_AXES = [
  {
    index: "A",
    label: "Control y riesgo",
    items: [
      "Auditorías técnicas",
      "Ingeniería de costos",
      "Análisis de riesgos operacionales",
    ],
  },
  {
    index: "B",
    label: "Continuidad e I+D+i",
    items: [
      "Gestión de procesos y mejora continua",
      "I + D + i",
      "Mantención industrial",
    ],
  },
] as const;

export const CERTIFICATIONS = [
  { code: "TE1", scope: "Instalaciones eléctricas" },
  { code: "TC4", scope: "Combustibles líquidos" },
  { code: "TC5", scope: "Equipos a presión DS 10" },
  { code: "TC6", scope: "Gas" },
  { code: "TC7", scope: "Centrales térmicas" },
] as const;

export const CERTIFICATION_SUMMARY = CERTIFICATIONS.map((item) => item.code).join(" · ");

export const COVERAGE_MILESTONES = [
  {
    index: "01",
    tag: "Caso 01",
    place: "Antofagasta · Sierra Gorda",
    href: "#proyecto-centinela",
    linkLabel: "Ver proyecto",
  },
  {
    index: "02",
    tag: "Caso 03",
    place: "Refinería · Centro",
    href: "#proyecto-enap",
    linkLabel: "Ver proyecto",
  },
  {
    index: "03",
    tag: "Sede",
    place: "Los Ángeles · Biobío",
    href: "#contacto",
    linkLabel: "Ir a contacto",
  },
] as const;

export const PROJECTS = [
  {
    index: "01",
    client: "Minera Centinela",
    location: "Sierra Gorda · Antofagasta",
    sector: "Minería",
    scope: "Mantención de Sistemas Supresores de Polvo",
    detail: "Chancador Primario y Secundario",
    image: "/proyectos/centinela.jpg",
    alt: "Planta industrial de Minera Centinela en Sierra Gorda",
  },
  {
    index: "02",
    client: "Codelco Chuquicamata",
    location: "Calama · Antofagasta",
    sector: "Minería",
    scope: "Certificación de Estanques de Combustibles Líquidos",
    detail: "Gerencia de Suministros",
    image: "/proyectos/codelco.jpg",
    alt: "Rajo de Chuquicamata y faena de Codelco en Calama",
  },
  {
    index: "03",
    client: "ENAP Refinerías",
    location: "Hualpén · Biobío",
    sector: "Refinería",
    scope: "Mejora de Procesos",
    detail: "Departamento de Ingeniería",
    image: "/proyectos/enap.jpg",
    alt: "Complejo industrial de ENAP Refinerías en Hualpén",
  },
] as const;

export type Project = (typeof PROJECTS)[number];
