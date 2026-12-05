# Which library for which job

Each job uses the library built for it. All are free and open source,
pinned to a version at least two weeks old. Notes come from each library's
own documentation (read December 2026), not from memory.

| Job | Library | Notes |
|---|---|---|
| Base parts (buttons, menus, dialogs, tabs, selects, sheets, drawers, tooltips, sidebar) | shadcn/ui on **Base UI** (`@base-ui/react`) | shadcn made Base UI its default in July 2026; Radix is still supported but we use one base. Components live in `client/src/components/sc`, brought in by `client/scripts/ui/import-shadcn.mjs` (style "nova", our `ui-*` colour names, calm depth). |
| Motion | **Motion** (`motion/react`) | `MotionConfig reducedMotion="user"` at the root. Springs with low bounce (≤ 0.2) or short eased tweens. `layout` / `layoutId` for tabs and lists, `AnimatePresence` for exits, `whileInView` with `viewport={{ once: true }}` for reveals. Use `LazyMotion` + `m` in heavy pages to keep the bundle small. |
| Motion on the base parts | **Animate UI** (`@animate-ui/react`) | Animates the primitives under shadcn components (menus, dialogs, tabs, selects, checkboxes) with restrained motion and reduced-motion handled. Licence: MIT + Commons Clause (allowed inside a website; forbids reselling the components). |
| Command bar (⌘K) | **cmdk** (via shadcn `command`) | |
| Graphs and trees (Nexus) | **React Flow** (`@xyflow/react` 13) | Import `@xyflow/react/style.css` after Tailwind. Colour mode follows our `data-mode` via `forceColorMode`. Custom nodes (mastery ring as SVG with a text label), custom edges, `fitView`. Layout: d3-hierarchy for radial trees, dagre for top-down trees. Memoised node components; one subject at a time. |
| Charts | shadcn **chart** on Recharts | `ChartContainer` needs a height; colours from `--chart-1..5`; `accessibilityLayer` on. |
| Tables | **TanStack Table** 9 | Build per table (sorting, filters, pagination, column visibility). |
| Long lists | **TanStack Virtual** | Problem lists, PYQ lists, logs. |
| Changing numbers | **NumberFlow** (`@number-flow/react`) | XP, streaks, counts, timers. |
| Toasts | **Sonner** (via shadcn `sonner`) | Reads the site's light or dark mode. |
| Smooth scroll | **Lenis** | Off when reduced motion is set; never on reading panes with their own scroll. |
| Icons | **Lucide** | The only icon set for new work. |
| Fonts | **Geist**, **Geist Mono** | One heading token. |
| Small effects | **Magic UI**, **React Bits** (MIT, via shadcn registry) | Only calm pieces: Number Ticker, Blur Fade, Border Beam (sparingly), Progressive Blur, Scroll Progress, Animated Beam (to show a real flow). Never Confetti, Cool Mode, Comic/Glitch text, cursor effects or shader hero backgrounds inside the app. |
| AI chat states (Hive) | shadcn `shimmer` utility, Motion | Thinking text shimmer, step rows that expand, streaming caret. |

## Rules

- One library per job. Don't add a second library that does the same thing.
- Before adding a library: read its docs, check the licence, check the
  version date, run both audits.
- Write down here what it is for.
