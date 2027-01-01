# Briefing de diseño y funcionamiento — Quinsac Web

Documento de traspaso para que otra IA agregue contenido respetando la estética **Industrial Editorial / Hairline Grid** y la mecánica existente del sitio.

---

## 1. Reglas obligatorias

- **Idioma:** todo el copy, comentarios y metadatos en español (`lang="es"`, `locale es_CL`).
- **Prohibición absoluta:** nunca incluir "Obras Civiles" en copy, metadatos ni servicios.
- **Seguridad:** no leer, modificar ni imprimir archivos `.env` ni credenciales.
- **Aprobación:** todo cambio de archivos o configuración debe describirse y esperarse aprobación explícita antes de ejecutarlo.
- **Estilo:** código limpio, TypeScript estricto, sin dependencias innecesarias; cambios modulares y acotados.
- **Verificación:** antes de dar por terminada una tarea, ejecutar `npx tsc --noEmit`, `npm run lint` y `npm run build` si aplica.

---

## 2. Stack y estructura

- **Framework:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript estricto, Tailwind CSS `4.3.3` (`@theme inline` en CSS).
- **Build:** Cache Components / Partial Prefetching; rutas estáticas `/`, `/_not-found`, `/icon.png`.
- **Fuentes:** `Inter` (`--font-inter`) y `JetBrains_Mono` (`--font-jetbrains-mono`) vía `next/font/google`, cargadas en `src/app/layout.tsx`.

### Archivos relevantes

| Ruta | Rol |
|---|---|
| `src/app/layout.tsx` | Metadatos SEO/OG, fuentes, script temprano de tema, `ThemeToggle` global. |
| `src/app/page.tsx` | Estructura completa de la landing (monolítica). |
| `src/app/globals.css` | Tokens de tema, utilidades Tailwind, animaciones, reduced-motion. |
| `src/lib/site.ts` | `sansStyle`, `monoStyle`, `focusRing`, `NAV_LINKS`, `FOOTER_NAV_LINKS`, `SERVICES`, `TRANSVERSAL_CAPABILITIES`, `PROJECTS`. |
| `src/components/ScrollFrameStage.tsx` | Canvas de fotogramas, scrub, HUD, relevo FLIP 01 → 02. |
| `src/components/SiteHeader.tsx` | Cabecera sticky, nav desktop y menú móvil. |
| `src/components/SiteFooter.tsx` | Pie con navegación y contacto. |
| `src/components/SectionEyebrow.tsx` | Etiqueta editorial con guion lima. |
| `src/components/RevealController.tsx` | Revelado por `IntersectionObserver` (`data-reveal`). |
| `src/components/ThemeToggle.tsx` | Toggle flotante de tema claro/oscuro. |

> **Legado:** `AboutSection.tsx`, `CoverageContactSection.tsx`, `DroneProposalSection.tsx`, `OperationSection.tsx`, `ProjectsSection.tsx`, `ServicesSection.tsx` y `SpecificationsSection.tsx` existen en `src/components/` pero **no se importan** en `page.tsx`. El contenido real vive en `page.tsx`; no editarlos pensando que cambian la página.

### Medios

- Logo: `public/brand/logo-quinsac.png` (`894×279`).
- Fotogramas: `public/frames/ensamble/frame_001.webp … frame_096.webp` y `public/frames/operacion/frame_001.webp … frame_096.webp` (96 por secuencia, 1440×810) más variante móvil `public/frames/<secuencia>/sm/frame_001.webp … frame_096.webp` (96 por secuencia, 960×540) para viewports `<1024 px`.
- Poster estático: `<picture>` bajo el canvas con `sm/frame_047.webp` para `<1024 px` y `frame_047.webp` para escritorio (cubre la pre-hidratación y el modo sin JavaScript sin descargar el HD en móvil).
- `next.config.ts` aplica `Cache-Control: public, max-age=604800, stale-while-revalidate=86400` a `/frames/*`, `/proyectos/*` y `/brand/*`.
- Proyectos: `public/proyectos/centinela.jpg`, `codelco.jpg`, `enap.jpg`.
- Videos fuente en raíz (no servidos): `ensamble.mp4`, `operacion.mp4`.

---

## 3. Tokens visuales

Definidos en `src/app/globals.css` y expuestos a Tailwind con `@theme inline` (clases semánticas como `bg-background`, `bg-surface`, `border-hairline`, `text-accent-text`, `bg-accent-lime`, `text-accent-ink`, `bg-surface-80`, etc.).

### Modo oscuro (por defecto)

| Token CSS | Valor | Uso |
|---|---|---|
| `--background` | `#12161a` | Fondo base |
| `--foreground` | `#e8edf0` | Texto principal |
| `--surface` | `#161c21` | Tarjetas y celdas |
| `--surface-elevated` | `#1a2228` | Hover / elevación |
| `--brand-green` | `#1e5c37` | Solo glow ambiental (nunca relleno de UI) |
| `--accent-lime` | `#82df26` | Acento lima, máximo 5–8 % de superficie: CTAs, indicadores, hairlines activos |
| `--accent-lime-hover` | `#93ef3a` | Hover del CTA lima |
| `--accent-text` / `--accent-border` | `#82df26` | Texto y borde de acento |
| `--accent-ink` | `#12161a` | Texto sobre fondo lima |
| `--hairline` | `rgba(255,255,255,0.08)` | Borde hairline estándar |
| `--hairline-strong` | `rgba(255,255,255,0.12)` | Bordes interactivos |
| `--hairline-stronger` | `rgba(255,255,255,0.24)` | Hover de bordes |
| `--hairline-badge` / `--hairline-subtle` | `rgba(255,255,255,0.14 / 0.18)` | Badges y subrayados |
| `--grid-line` | `rgba(255,255,255,0.08)` | Grilla del hero y fallback de canvas |
| `--surface-80 / 90 / 45` | `rgba(22,28,33, .8 / .9 / .45)` | HUD, cabecera, overlays |
| `--surface-deep` | `#0e1215` | Fondo de imágenes de proyecto |
| `--header-bg` | `rgba(18,22,26,0.92)` | Cabecera sticky |
| `--menu-bg` | `rgba(18,22,26,0.98)` | Menú móvil |
| Glows hero | `rgba(30,92,55, .34 / .1)` | Resplandor superior izquierdo |
| Glows cierre | `rgba(30,92,55, .3 / .08)` | Resplandor inferior derecho |
| `--fallback-glow-1/2` | `rgba(30,92,55, .38 / .12)` | Respaldo estático del canvas |
| `--canvas-backdrop/glow/glow-mid/grid/text/muted` | Variantes para canvas | Paleta leída por JS |
| `--floating-shadow` | `rgba(0,0,0,0.35)` | Sombra del toggle |
| `--ease-out-expo` | `cubic-bezier(0.16,1,0.3,1)` | Curva editorial principal |
| `--ease-out-quint` | `cubic-bezier(0.23,1,0.32,1)` | Curva de salida/hover |

### Modo claro (`:root[data-theme="light"]`)

- Fondo `#f1f4ef`, texto `#121a15`, superficie `#ffffff`, elevada `#e8eee7`, profunda `#dde5dc`.
- **Cambio clave de acento:** `--accent-text` y `--accent-border` pasan a `#1e5c37` (verde oscuro) para contraste; `--accent-lime` sigue `#82df26` solo en CTAs e indicadores; hover `#72ca18`.
- Hairlines pasan a tintas oscuras: `rgba(18,22,26, .1 / .14 / .16 / .22 / .26)`.
- Glows verdes reducidos aprox. a la mitad (`.16 / .05 / .14 / .04`).
- Override específico: las clases `.text-zinc-100 … .text-zinc-600` se reescriben a tintas verdosas oscuras (`#121a15`, `#1e2a22`, `#2e3b33`, `#47564c`, `#56655b`, `#58675d`) para conservar contraste ≥ 4.5:1. **No usar hex directos en texto nuevo**: usar `text-foreground`, `text-zinc-*` o `text-accent-text`.
- Funcionamiento: script inline en `<head>` lee `localStorage["quinsac-theme"]` o `prefers-color-scheme`, fija `data-theme` y `colorScheme` en `<html>` (por defecto oscuro); `ThemeToggle` usa `useSyncExternalStore` con `MutationObserver`. `themeObserver` en el canvas relee la paleta y repinta.

---

## 4. Tipografía y escalas

- **Inter** para títulos y cuerpo; **JetBrains Mono** para índices, labels, telemetría y metadatos (aplicado con `style={monoStyle}` o clase `font-mono`).
- Labels mono estándar: `text-[10px] uppercase tracking-[0.24em] text-zinc-500`; eyebrows con `tracking-[0.3em]`; telemetría con `tabular-nums`.
- Títulos: `font-semibold tracking-[-0.02em] text-balance`; H2 de capítulo `text-3xl sm:text-[2.35rem] leading-tight`; H3 de subsección `text-xl`; H4 de tarjeta `text-base`/`text-sm`.
- H1 hero: `text-4xl sm:text-6xl lg:text-7xl leading-[1.04] tracking-[-0.03em]`.
- Cuerpo: `text-sm leading-6 sm:text-base sm:leading-7`; tarjetas `text-[13px] leading-6`; labels técnicos `text-[10px]`.
- CTAs: `text-[12px] font-semibold uppercase tracking-[0.2em]` con `h-11`/`h-12`.

---

## 5. Grilla y sistema editorial

- Contenedor `max-w-[1440px]` con `px-5 sm:px-8 lg:px-10`; secciones `py-16 lg:py-24`.
- Grilla de 12 columnas en `lg` con `gap-8`: hero `col-span-8` + ficha `col-span-4`; split `col-span-5` (editorial) + `col-span-7` (visor).
- **Patrón hairline:** cuadrículas con `grid gap-px overflow-hidden border border-hairline bg-hairline` e hijos `bg-surface` (genera separadores de 1 px sin bordes dobles). Aplicado en misión/visión/valores, entregables dron, especificaciones, sedes, servicios y franja técnica.
- Separación entre secciones: `border-b border-hairline` / `border-t border-hairline`.
- Acento lima contenido: barras `h-px w-8 bg-accent-lime`, puntos `h-1 w-1 bg-accent-lime` (o `h-1.5 w-1.5` en marcos), subrayados y CTAs; nunca superficies grandes lima.
- Hero: glow radial verde arriba-izquierda + grilla de 88 px enmascarada (`linear-gradient(to bottom, black, transparent 92%)`). Cierre: glow espejado abajo-derecha.
- `html { scroll-behavior: smooth; scroll-padding-top: 5rem; }`; anclas con `scroll-mt-24`/`scroll-mt-28`.
- Header sticky `top-0 z-50` (64 px móvil / 72 px desktop). El visor del recorrido compensa con `top-16`.

---

## 6. Arquitectura de la página (`src/app/page.tsx`)

Orden real del DOM:

1. **Skip link** "Saltar al contenido" → `#contenido` (visible solo con foco, `focus:z-[60]`).
2. **`SiteHeader`**: logo, nav desktop (`NAV_LINKS`), CTA "Cotizar proyecto", botón hamburguesa y panel móvil `#menu-movil` (cierra con Escape, al elegir enlace o al pasar a `lg`).
3. **`RevealController`**: añade `.js-reveal` y `data-revealed="true"` a los `[data-reveal]` con `IntersectionObserver` (`threshold: 0.15`, `rootMargin: 0px 0px -8% 0px`).
4. **`#inicio` (Hero)**:
   - Eyebrow "Quinsac Limitada · Ingeniería aplicada".
   - H1: "Precisión que se ensambla." + `span` en `text-zinc-400` "Operación que se sostiene."
   - Párrafo con claim en negrita: "El talento es nuestro Patrimonio.".
   - CTAs: "Recorrer el proceso" (lima → `#recorrido`) y "Cotizar proyecto" (borde → `#contacto`).
   - Ficha lateral (`aside`): Secuencias `02`, Fotogramas `096`, Relevo `α`; línea "Scroll · Ensamble (001–096) → Relevo → Operación (001–096)"; Casa matriz Los Ángeles · Biobío / Sucursal Calama · Antofagasta.
   - Entrada `hero-rise` escalonada (delays 60–340 ms).
5. **`#recorrido`** (`data-stage-scroll`, `overflow-x-clip`, `border-b`): núcleo narrativo.
   - Overlay decorativo desktop (`hidden lg:block`, sticky `top-16`, `z-30`): marcos `.stage-split-frame-ensamble` / `.stage-split-frame-operacion`, `.stage-sweep` y `.stage-trail`.
   - Grilla: columna `.stage-editorial-col` (`order-2 lg:col-span-5`) + `ScrollFrameStage` (`.stage-visual-panel order-1 lg:col-span-7`).
   - **Columna editorial**, en orden:
     - **Telemetría operativa** (`bg-surface-45`): "Lectura por capítulos · 04"; odómetros `M-01 +15 años`, `M-02 02 sedes`, `M-03 05 sectores`, cada uno con 7 ticks (primero lima); conmutador `01 · Ensamble` / `02 · Operación` con indicador deslizante.
     - **`#ensamble`** (Cap. 01/04, eyebrow "01 · Ensamble"): relato corporativo; `#nosotros` (ancla de nav) con sectores de experiencia (Minería, Celulosa y papel, Energía, Refinerías, Procesos industriales) y grilla Misión / Visión / Valores / Política integrada.
     - **`#operacion`** (Cap. 02/04): "Del ensamble a la operación continua." + panel "Secuencia operativa": 01 Preparación, 02 Ejecución, 03 Continuidad + nota "Secuencia · Ensamble 001–096 → Relevo → Operación 001–096".
     - **`#alcances`** (Cap. 03/04): intro + subsecciones:
       - `#servicios`: 4 tarjetas `SERVICES` (Consultoría y Gestión Ambiental; Ingeniería y Gerenciamiento; Soluciones Aéreas con Drones; Construcción y Montaje Industrial), chips `TRANSVERSAL_CAPABILITIES`, CTA "Solicitar propuesta".
       - `#dron`: 4 entregables (Plan de vuelo, Captura georreferenciada, Procesamiento técnico, Entrega accionable), usos (Topografía, Fotogrametría, Inspección, Monitoreo ambiental), enlace "Evaluar levantamiento aéreo".
       - `#proyectos`: 3 tarjetas `PROJECTS` con imagen (`/proyectos/*.jpg`), badge "Caso 0X", ubicación, cliente, alcance, detalle y sector; zoom de imagen `scale(1.03)` en hover.
       - `#especificaciones`: 6 celdas `SPEC_CELLS` (R-01 Trayectoria, R-02 Sedes operativas, R-03 Certificaciones TE1·TC4·TC6·TC7·TC5, R-04 Piping AC·INOX·HDPE, R-05 Gestión ambiental SEIA·PAS, R-06 Registro aéreo RPAS).
     - **`#contacto`** (Cap. 04/04): `#cobertura` con 2 sedes (Casa Matriz Los Ángeles, Sucursal Norte Calama), bloque de contacto directo (`contacto@quinsac.cl`, `9695 0030`, `7138 2007`, `www.quinsac.cl`) y CTA lima `mailto:` con asunto "Cotización de proyecto - Quinsac".
6. **Franja técnica** (`aria-label="Franja de especificaciones y capacidades"`): resumen `SPEC_CELLS` en grilla 2/3/6 columnas + enlace "Ver ficha completa" → `#especificaciones`.
7. **`#cierre`**: glow inferior derecho, "Cierre · Siguiente capítulo", H2 "¿Listo para el siguiente capítulo de tu operación?", CTA lima, accesos mail/teléfono y sedes.
8. **`SiteFooter`**: logo, claim, navegación `FOOTER_NAV_LINKS`, contacto, sedes y copyright 2026.

### Anclas activas

`#inicio`, `#contenido`, `#recorrido`, `#ensamble`, `#nosotros`, `#operacion`, `#alcances`, `#servicios`, `#dron`, `#proyectos`, `#especificaciones`, `#contacto`, `#cobertura`, `#cierre`, `#registro-visual`.

Los enlaces de `NAV_LINKS` y `FOOTER_NAV_LINKS` en `src/lib/site.ts` apuntan a estas anclas: si se agrega una sección con ancla, actualizar ambos arreglos.

---

## 7. Scroll narrativo 01 Ensamble → 02 Operación

Implementado en `src/components/ScrollFrameStage.tsx` (`id="registro-visual"`, client component).

### Estructura y responsive

- `<section>` raíz: móvil `h-[360svh] min-h-[1500px]`; desktop `lg:sticky lg:top-0 lg:h-svh lg:min-h-0 lg:self-start`.
- `.stage-visual-frame`: `sticky top-16 h-[calc(100svh-4rem)] min-h-[420px]` en móvil; `lg:static lg:h-full lg:w-[calc(100%-0.75rem)] lg:border-y-0`.
- Dentro: `.stage-visual-content` → respaldo estático (glow radial + grilla 72 px + marco hairline + texto "Registro aéreo · Dron / Ensamble / Operación") + poster estático (`next/image`, `frame_047.webp`, `unoptimized`) + `<canvas role="img">` + capa de callouts `.stage-callout` + HUD.
- `src/app/layout.tsx` precarga `frame_001.webp` con dos `<link rel="preload" media>`: `sm/` para `max-width: 1023px` y `hd` para `min-width: 1024px`.
- `data-frame-variant="hd|sm"` expuesto en la sección: `sm` si `matchMedia("(max-width: 1023px)")` al montar (reduce memoria de decodificación ~56 % en móvil).
- En móvil la columna editorial va después del visor (`order-2` vs `order-1`), sin sticky de columnas; `overflowX = 0`.

### Fases de scroll (`p ∈ [0,1]`)

| Fase | Rango | Comportamiento |
|---|---|---|
| `ensamble` | `0 → 0.46` | Scrub frame `001 → 096` con blending continuo. |
| `relevo` | `0.46 → 0.54` | Deslizamiento horizontal de derecha a izquierda entre ensamble 096 y operación 001 con `easeInOutCubic`: diapositivas contiguas a ancho completo, sin cross-dissolve ni superposición de fotogramas. El indicador retrocede 100 % → 0 %. |
| `operacion` | `0.54 → 1` | Scrub frame `001 → 096`. |
| `estatico` | reduced-motion | Frame fijo índice `STATIC_FRAME_INDEX = 47`, HUD en `FIJO`, sin listeners de scroll. |

- Constantes: `FRAME_COUNT=96`, `ENSAMBLE_END=0.46`, `RELEVO_END=0.54`, `INITIAL_BURST_COUNT=15`, `RELEVO_PREROLL_COUNT=6`, `SCRUB_TIME_CONSTANT_MS=80`, `SCRUB_SETTLE_EPSILON=0.00035`, `MAX_CONCURRENT_LOADS=6`, `MAX_CONCURRENT_DECODES=2`, `DECODE_STAGGER_MS=12`, `BLEND_FRACTION_THRESHOLD=0.05`, `SAFE_CONTAIN=0.94`.
- Driver del progreso: en desktop `[data-stage-scroll]` (sección completa); en móvil el propio visor. `targetProgress = clamp(-rect.top / (rect.height - innerHeight), 0, 1)`.

### Render en canvas

- Resolución interna = CSS × `min(devicePixelRatio, 2)`; `imageSmoothingQuality = "high"`.
- `drawContain` con margen seguro 6 % (`SAFE_CONTAIN = 0.94`) para que la micro-cámara no recorte el dron.
- Micro-cámara (desactivada en reduced-motion): `zoom = 1.006 + 0.006·sin(4πp)`, `panX = 2.2·sin(2πp)`, `panY = 1.4·cos(2πp)`.
- **Frame-blending continuo:** dibuja frame base; si la fracción decimal > `0.05`, superpone el siguiente con `globalAlpha = fracción`.
- **Scrub con damping exponencial** independiente de FPS; `rAF` se detiene al asentarse (`|target - displayed| < epsilon`).
- **Precarga:** ráfaga inicial obligatoria `ensamble 0..14` + `operacion 0..5` con boost de prioridad; luego el resto y los extremos (0 y 95 ya incluidos en la ráfaga). Cola de hasta 6 cargas simultáneas, prioridad por cercanía al playhead (+3000 − 60·distancia); `img.decode()` explícito con máximo 2 decodificaciones simultáneas y stagger de 12 ms. El `<link rel="preload">` del layout y el poster `frame_047` cubren la pre-hidratación.
- **Fallback:** si falla `frame_001` la secuencia se marca `unavailable` y se dibuja `paintPlaceholder` (glow + grilla + marco + título/subtítulo en mono). Si no hay ningún frame aún, se pinta el fondo del tema.
- **Paleta adaptativa:** `readCanvasPalette()` lee `--canvas-backdrop`, `--canvas-glow`, `--canvas-glow-mid`, `--glow-transparent`, `--canvas-grid`, `--accent-lime`, `--canvas-text`, `--canvas-muted`; el `MutationObserver` de `data-theme` la relee y repinta.
- Datos expuestos en el DOM del visor: `data-phase`, `data-sequence`, `data-frame`, `data-sequence-progress`, `data-transition`, `data-reduced-motion`.

### HUD

- Contenedor `pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-5 pb-20 sm:p-7 sm:pb-20 lg:px-8 lg:pb-20 lg:pt-24 xl:px-10`, `aria-hidden="true"`, paneles `border-hairline bg-surface-80 backdrop-blur-sm`.
- Superior izquierdo: "Registro aéreo · RPAS" + pista deslizante `.hud-scene-track` (3 columnas: `01 · Ensamble`, `02 · Operación`, `Encuadre estático`) en ventana `w-[172px] sm:w-[188px] overflow-hidden`.
- Superior derecho (`hidden sm:block`): "Quinsac / Ficha RPAS" + "2 × 096 fotogramas".
- Inferior izquierdo: "Fotograma" + contador único `F 001 / 096` (`frameLabelRef`, sin superposiciones).
- Inferior derecho: pista `.hud-phase-track` (Ensamble / Operación / Estático) en ventana `w-[76px] overflow-hidden`, porcentaje `000%`/`FIJO` y barra de progreso `scaleX(sequenceProgress)` (`origin-left bg-accent-lime` sobre `h-px bg-hairline`).
- Las pistas se desplazan con `translate3d` a `-33.333 %` (operación) y `-66.666 %` (estático) según `data-stage-state`.

### Callouts por etapa

- Capa `.stage-callout` (`z-[15]`, `aria-hidden="true"`, `pointer-events-none`) entre el canvas y el HUD, anclada al rectángulo real del fotograma `contain` mediante variables `--stage-frame-left/top/width/height` calculadas en `applyCanvasSize`. 7 bloques `STAGE_CALLOUTS`: 3 de ensamble (Planificación / Montaje / Puesta en marcha), 1 de relevo y 3 de operación (Preparación / Ejecución / Continuidad), con copy tomado de la columna editorial existente.
- `syncCallouts(sample)` se ejecuta dentro de `syncHud`: calcula el índice con `calloutIndexFor(displayedProgress)` y solo escribe `data-visible="true|false"` en los nodos (sin estado React). Solo anima `opacity` en 200 ms; no se traslada ni se oculta durante `travel`, por lo que se mantiene alineado al borde superior izquierdo del fotograma en todos los viewport. Con reduced-motion queda todo en `false`.

### Relevo de columnas (FLIP + 3 tiempos)

- Solo se anima en desktop (`min-width: 1024px`), sin reduced-motion y en transiciones `ensamble ↔ operacion`.
- Ritmo acoplado al scroll: `pace = clamp(1 - max(0, scrollVelocity - 0.35)·0.14, 0.68, 1)` (velocidad suavizada px/ms, reseteada tras pausas > 100 ms). Se expone como `--stage-pace`.
- Base: salida `156 ms`, viaje `480 ms`, entrada `380 ms`, stagger `96 ms` (todos multiplicados por `pace`).
- Estados en `#recorrido`: `data-stage-state="ensamble|operacion|estatico"` y transitorio `data-stage-transition="exit|travel|enter"`.
- Secuencia:
  1. `exit`: se fija `--stage-exit-x` (`-12px` forward / `12px` reverse) y `--stage-enter-x` (`16px` forward / `-16px` reverse); los hijos de `.stage-editorial-col` salen con opacidad 0 y `translate3d(exit-x)` (duración 108 ms ease-out-quint, delays 0/12/24/36/48 ms).
  2. `travel`: se mide `getBoundingClientRect().left` del panel antes de invertir el `order`; se aplica el nuevo `data-stage-state`; se mide después; `deltaX = before - after`; WAAPI anima `.stage-visual-panel` de `translate3d(deltaX)` a `0` con duración `travelMs` y `cubic-bezier(0.65,0,0.35,1)`. La editorial permanece oculta y `.stage-visual-content` se escala a `0.992`.
  3. `enter`: la editorial entra con opacidad 1 y `translate3d(0)` (380 ms `cubic-bezier(0.22,1,0.36,1)`, delays 0/24/48/72/96 ms).
  4. Fin: se elimina `data-stage-transition` y las variables temporales.
- Inversión real en desktop:
  - Ensamble: editorial `order:1` con `border-right`; visor `order:2`.
  - Operación: editorial `order:2` con `border-left`; visor `order:1`.
  - `.stage-visual-frame` se desplaza `0.75rem` a la derecha en operación.
- Estado lógico durante el relevo: pasa a operación cuando `mix > 0.42` si ya estaba en operación, o `mix >= 0.58` al entrar; con reduced-motion pasa a `estatico`.
- Cancelación/robustez: si el scroll vuelve al estado original se cancelan timers y pistas; `settleLayoutTransition()` asienta el layout ante resize/zoom/mobile/RESIZE de canvas; cleanup completo al desmontar.
- `will-change` solo just-in-time bajo `[data-stage-transition]` (y en `travel` para `.stage-visual-panel` y `.stage-trail-edge`); en reposo no hay capas promovidas.

### Barrido y estela

- `.stage-sweep`: barrido direccional de scroll durante el relevo. `--stage-sweep-x` va de `0 %` a `-100 %` con `mix` (derecha → izquierda, igual que los fotogramas); `--stage-sweep-opacity = sin(π·mix)·0.85`. Haz de 18 % de ancho con gradiente lima al 14 % y línea de 1 px `#82df26`. Se oculta (`opacity:0`) durante `travel`.
- `.stage-trail` (visible solo en `travel`): `.stage-trail-edge` de 2 px con gradiente vertical lima, animación `stage-trail-sweep` (`480ms × pace`, `cubic-bezier(0.65,0,0.35,1)`) que recorre de `-2px` a `105vw` con fades, más estela de hasta `min(30vw, 280px)` con gradiente lima al 7 %.
- Marcos `.stage-split-frame-*`: borde hairline `inset-4` con barra lima de 16 px y cuadrado de 1.5 px; el de ensamble arriba-izquierda, el de operación abajo-derecha; cruzan opacidad y `±22px` (560 ms / 320 ms).

---

## 8. Movimiento, hover y accesibilidad

- **Regla base:** animar solo `transform` y `opacity` (o `<canvas>` / WAAPI); nunca `width`, `height`, `top` o `left`.
- **Reveal:** `.js-reveal [data-reveal]` oculto (`opacity:0`, `translate3d(0,20px,0)`) y `.js-reveal [data-reveal][data-revealed="true"]` visible (600 ms ease-out-expo). Sin JS o con reduced-motion todo queda visible; `style={{ transitionDelay: "80ms" }}` se usa para escalonar.
- **Hover** solo bajo `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`: subrayado `.nav-link::after` (`scaleX`), línea superior lima y fondo elevado en `.capability-card`, zoom `1.03` en `.project-image`, borde/color e ícono rotado `-14deg` en `.theme-toggle`.
- **Foco:** usar `focusRing` (`focus-visible:outline-2 outline-offset-4 outline-accent-border`) en todo elemento interactivo; objetivos táctiles mínimos de 44 px (`h-10`/`min-h-11`/`h-11`/`h-12`).
- **`prefers-reduced-motion: reduce` (degradación por tiers):**
  - **Tier 1/2 eliminado:** sin `scroll-behavior: smooth`, sin animaciones `hero-rise`/`mobile-menu`, sin reveal, sin transiciones de `.stage-*`, sin transforms, sin `.stage-sweep`/`.stage-trail`, sin `pressable:active` scale, sin paneo de ícono.
  - **Tier 3 conservado:** fades de color/borde en `.nav-link`, `.pressable`, `.theme-toggle` (150 ms).
  - **JS:** `ScrollFrameStage` salta a fase `estatico` (frame 47), sin listeners de scroll/resize, sin WAAPI y sin inercia; el `layoutState` se fija directo en `estatico`. `RevealController` revela todo y no añade `.js-reveal`. Escucha cambios en caliente de la preferencia.
- **Semántica:** un `h1`, `h2` por capítulo, `h3` por subsección, `h4` por tarjeta; decoraciones con `aria-hidden="true"`; `aria-label` en regiones y `<canvas>`; skip link; menú móvil con `aria-expanded`/`aria-controls`.
- **Contraste:** los niveles `text-zinc-500` y `text-zinc-600` se sobrescriben en `globals.css` (oscuro `#8f9ba3`/`#849098`; claro `#56655b`/`#58675d`) para mantener ≥ 4.5:1 sobre superficies; el tema claro conserva la escala verdosa. Las listas de descripción (`<dl>`) deben contener solo `<dt>`/`<dd>` directos dentro de cada `<div>` agrupador.
- **Callouts en móvil:** `.stage-callout` se ancla al borde superior izquierdo del fotograma real (no al contenedor completo) y muestra solo código y título bajo `sm` (el detalle aparece desde `sm`); el HUD inferior reserva `pb-20` para no chocar con `ThemeToggle`.

---

## 9. Cómo agregar contenido con coherencia

### Nueva tarjeta / celda / ítem

- Reutilizar el patrón hairline: contenedor `grid gap-px overflow-hidden border border-hairline bg-hairline`, hijo `bg-surface p-5`.
- Estructura interna típica: label mono `text-[10px] uppercase tracking-[0.24em] text-zinc-500` + título `font-semibold text-foreground` + detalle `text-[13px] leading-6 text-zinc-400`; viñetas con punto `h-1 w-1 bg-accent-lime`.
- Añadir `data-reveal` a bloques nuevos (y `transitionDelay` moderado si se escalonan).
- Datos reutilizables van en `src/lib/site.ts` (`SERVICES`, `PROJECTS`, etc.); datos exclusivos de `page.tsx` están como constantes arriba del componente (`SPEC_CELLS`, `OFFICES`, `OPERATION_STAGES`, etc.).
- `SPEC_CELLS` se muestra duplicado en `#especificaciones` y en la franja técnica: si se edita, se refleja en ambos.

### Nueva sección o capítulo

- Mantener el ritmo de capítulos `01 · Ensamble`, `02 · Operación`, `03 · Alcances`, `04 · Contacto` (eyebrow + `Cap. 0X / 04`).
- Si se agrega una sección fuera de `#recorrido`, usar `<section id="..." className="border-b border-hairline bg-background">` con contenedor `mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24`.
- Si se agrega subsección dentro de `#alcances`, usar `subSectionClass` (`scroll-mt-28 border-t border-hairline pt-10 mt-10`).
- Si se agrega enlace de navegación, actualizar `NAV_LINKS` y/o `FOOTER_NAV_LINKS` en `src/lib/site.ts` con el ancla correspondiente.

### Imágenes y medios

- Nuevas imágenes de proyecto: guardar en `public/proyectos/` y registrar en `PROJECTS` (index, client, location, sector, scope, detail, image, alt). Usar `next/image` con `fill`, `sizes` y `object-cover`; el contenedor ya tiene `aspect-[16/9] overflow-hidden` y `.project-image` para el hover.
- No reemplazar los 96 fotogramas sin mantener el formato `frame_001.webp … frame_096.webp` en ambas carpetas (y su variante `sm/`); si faltan medios, el canvas cae automáticamente al respaldo estático.
- Regenerar medios: `node scripts/extract-frames.mjs` exige los videos `ensamble.mp4`/`operacion.mp4` en la raíz, extrae 96 frames 1440×810 y deriva `sm/` 960×540; con `node scripts/extract-frames.mjs --sm-only` solo se deriva `sm/` desde los frames 1440×810 existentes.

### Prohibiciones de diseño

- No introducir nuevos colores fuera de los tokens; no usar `--brand-green` como relleno de botones o tarjetas (solo glow).
- No superar el acento lima en más del 5–8 % de la superficie visible.
- No animar propiedades de layout ni añadir librerías de animación.
- No eliminar `overflow-x-clip` de `#recorrido` (rompe el sticky y provoca desborde de 6 px en ensamble).
- No usar View Transitions API en el relevo (duplicaría la animación y puede parpadear con sticky).
- Mantener el texto sin menciones a "Obras Civiles".

---

## 10. Checklist antes de cerrar un cambio

1. `npx tsc --noEmit`
2. `npm run lint`
3. `npm run build`
4. `rg -n "Obras Civiles" src` sin coincidencias.
5. `npm run test:e2e` (Playwright + axe).
6. Revisar en desktop (≥1024 px), móvil y con `prefers-reduced-motion: reduce` que no haya overflow horizontal ni errores de consola.

---

## 11. Pruebas E2E (Playwright + axe)

- **Instalación única:** `npm install` y `npx playwright install chromium webkit` (binarios en caché local, fuera del repo).
- **Comando:** `npm run test:e2e` levanta `npm run build && npm run start` en `http://localhost:3000` (si el puerto está ocupado, detener el proceso antes); `npm run test:e2e:ui` abre el modo interactivo.
- **Proyectos:** `desktop-chromium` (1440×900), `tablet-chromium` (820×1180, variante `sm`), `mobile-chromium` (390×844, DPR 2), `mobile-webkit` (390×844, DPR 3) y `reduced-motion` (solo `tests/e2e/reduced-motion.spec.ts`).
- **Cobertura:**
  - `tests/e2e/scroll-stage.spec.ts`: DPR del canvas, poster responsive, variante de frames solicitada por red (`sm` <1024 px / `hd` escritorio), fases/frames/HUD/callouts en 7 checkpoints, overflow horizontal y reversibilidad del relevo. Guarda capturas en `test-results/artifacts/…` en `p=0.23`, `0.50` y `0.78`.
  - `tests/e2e/reduced-motion.spec.ts`: encuadre estático 048, sin callouts ni reacción al scroll, y cambio de preferencia en caliente.
  - `tests/e2e/accessibility.spec.ts`: axe (WCAG A/AA) en tema inicial y alterno tras revelar toda la página; menú móvil, pestañas de certificación por teclado, switch de Centinela y persistencia de tema.
  - `tests/e2e/navigation.spec.ts`: anclas de `NAV_LINKS`/`FOOTER_NAV_LINKS`, metadatos, `h1` único, ausencia de "Obras Civiles" y salto de ancla en escritorio.
- **Errores:** la fixture `tests/e2e/fixtures.ts` falla cualquier prueba con `console.error` o excepción no capturada.
- **Artefactos ignorados:** `test-results/`, `playwright-report/`, `blob-report/`, `.lighthouse/` (también en `eslint.config.mjs`).
