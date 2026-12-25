<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- QUINSAC-PROJECT-RULES:START -->
# Quinsac Web — Industrial Editorial / Hairline Grid

## Stack & Workflow
- Framework: Next.js (App Router), TypeScript, Tailwind CSS.
- Code edits via OpenCode must be modular and scoped to atomic components.
- Never include "Obras Civiles" in copy, metadata, or service listings.

## Visual Tokens
- Background: `#12161A`
- Surface: `#161C21`
- Surface Elevated: `#1A2228`
- Brand Green (ambient glow only): `#1E5C37`
- Accent Lime (5–8% max: CTAs, focus rings, active indicators): `#82DF26`
- Hairline border: `1px solid rgba(255, 255, 255, 0.08)`
- Typography: `Inter` (sans) + `JetBrains Mono` (indices, labels, telemetry).

## Planned Component Architecture
- `src/components/Navbar.tsx`
- `src/components/SectionFrame.tsx`
- `src/components/SpecCell.tsx`
- `src/components/ScrollFrameStage.tsx`
- `src/components/IndexFooter.tsx`

## Accessibility & Performance Rules
- Respect `prefers-reduced-motion: reduce`.
- Keep animations GPU-composited (`transform`, `opacity`, `<canvas>` frame draws).
- Provide clean static fallbacks when media assets are absent.
<!-- QUINSAC-PROJECT-RULES:END -->