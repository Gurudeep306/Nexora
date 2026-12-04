# Nexora Design System — Master Specification

**System:** Unified Dual-Mode Interface (**Nexora Light** + **Nexora Dark**)
**Architecture:** Zero-lag OKLCH CSS tokens, `1px` hairline borders, specular dark elevation, tabular numerals (`tnum`), and clean Bento Grid layouts across every page.

## 1. Color Tokens (OKLCH)
- **Nexora Light:** Pearl-stone canvas (`oklch(0.972 0.002 260)`), pure white cards (`oklch(1 0 0)`), subtle hover (`oklch(0.952 0.003 260)`), hairline border (`oklch(0.862 0.005 260)`), obsidian ink (`oklch(0.16 0.006 260)`), cobalt-indigo accent (`oklch(0.48 0.16 265)`).
- **Nexora Dark:** Obsidian canvas (`oklch(0.138 0.006 265)`), charcoal cards (`oklch(0.172 0.008 265)`), raised surface (`oklch(0.205 0.009 265)`), top-edge specular highlight (`inset 0 1px 0 oklch(1 0 0 / 0.08)`), hairline border (`oklch(0.32 0.01 265)`), crisp ink (`oklch(0.962 0.004 265)`), electric-indigo accent (`oklch(0.75 0.14 268)`).

## 2. Typography
- **Display / Headings:** `Inter Tight Variable` (`-0.025em` to `-0.03em` tracking, weight `600–650`)
- **UI Body:** `Geist Variable` (antialiased, `tabular-nums` for all metrics, ratings, XP, and tables)
- **Code:** `JetBrains Mono Variable`

## 3. Page Architecture
- **Appearance (`/theme`) & Admin (`/admin`):** Side-by-side Light/Dark visual window cards + Accent, Ink, Fonts, Tab Style (`underline` / `pill` / `segmented`), Corners, and site-wide enforcement.
- **Profile (`/u/:username`):** Unified cover banner + Bento KPI cards (`Colophon`) + modular `Folio` panels.
- **Nexus (`/nexus`):** Structured **Skill Map** (`index`) default + optional **Tree View** (`map`) and **Ranks** (`ranks`).
- **Home (`/hub`) & Auth (`/auth`):** Tight modern command dashboard and zero-lag radial auth stage.
