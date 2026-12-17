# incident.md — DESIGN.md

## Visual Theme & Atmosphere
Utilitarian, high-contrast engineering console inspired by `getdesign.md` and Swiss architectural grids. Matte near-black surfaces, continuous 1px hairline borders, tight monospace metadata, zero decorative gradients, and a single electric acid-lime (`#C8FF00`) primary signal accent.

## Foundations (Color Palette)
- `canvas`: `#0A0A0A` — Primary page background
- `surface`: `#111111` — Panels, table containers, top navigation
- `surface-hover`: `#171717` — Interactive row and button hover states
- `hairline`: `rgba(255, 255, 255, 0.10)` — Structural 1px grid dividers and borders
- `accent`: `#C8FF00` — Electric acid-lime primary CTA, active memory marker, hero ribbon
- `accent-foreground`: `#0A0A0A` — High-contrast ink on acid-lime surfaces
- `ink`: `#F4F4F5` — Primary headings and body
- `ink-secondary`: `#A1A1AA` — Supporting copy and descriptions
- `ink-muted`: `#71717A` — Monospace labels, table headers, muted punchlines
- `semantic-critical`: `#F43F5E` — SEV-1 / Error states
- `semantic-warning`: `#F59E0B` — SEV-2 / Warning states
- `semantic-success`: `#22C55E` — Resolved / Verified states

## Typography
- Primary UI: `Inter`, system sans-serif, tight tracking (`-0.025em`) on uppercase display headlines
- Technical / Metadata / Numbers: `JetBrains Mono`, monospace with `tabular-nums`
- Section eyebrows: `11px` uppercase monospace with wide tracking (`0.08em`)

## Layout & Component Rules
- Prefer continuous `1px` hairline borders (`border`, `divide-x`, `divide-y`) over drop shadows.
- Keep border radii tight (`0px` on flush grid cells, `4px` on badges/inputs, `6px` on standalone action strips).
- Render lists and catalogs as crisp, flat, hairline-ruled rows rather than multi-nested card stacks.
- Reserve `#C8FF00` strictly for primary actions and core Hindsight memory signals.
