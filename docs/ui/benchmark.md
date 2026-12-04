# The quality bar

Every page and every change must meet this bar before it is merged. It is
the owner's line: nothing below it ships. When in doubt, choose the calmer,
more solid, better-built option.

## The look

- **Premium and calm, made to last.** Nothing trendy, nothing cartoonish,
  nothing that looks drawn or painted. Solid surfaces, quiet depth, clear
  type. Reference: `docs/ui/reference/calm.html`.
- **Two themes only**: light and dark (`client/src/theme/palettes.ts`).
  Dark has a faint blue tint; both are mostly neutral.
- **Colour means something.** The accent is for the main action, the current
  item and "due" or "new" text. Success, warning and error are for state. Everything
  else is neutral.
- **No outline boxes everywhere.** A card is a surface plus a faint edge
  (`--ui-edge`) and soft depth (`--ui-elev-1`, popovers `--ui-elev-2`).
  Inputs are filled fields.
- **Never**: gradient text, glow blobs, neon shadows, rainbow bars, emoji
  as icons, clip-art, bouncy or springy motion on content, decorative
  animation that teaches nothing.
- **One icon set** (Lucide), drawn in the quiet neutral style.
- **Type**: Geist for the interface, Geist Mono for code and numbers in
  code, one heading face set by a single token.
- **One primary button per screen.**
- **References are inspiration only.** Never copy another product's look.

## The feel

- Motion is short (150–300 ms), eased, and explains a change. Exits are
  quicker than entrances. Everything respects `prefers-reduced-motion`.
- Every async view has a skeleton shaped like the real content, an empty
  state with a clear next step, and an error state with a retry.
- Hover, press and focus feedback on everything clickable. Focus is always
  visible.
- Numbers that change animate (NumberFlow); long lists stay fast
  (TanStack Virtual).

## Measurable gates (all must pass)

| Gate | How |
|---|---|
| Server tests | `npm test` |
| Types | `cd client && npx tsc -b` |
| Lint | `cd client && npx oxlint <touched files>`, no new warnings |
| Build | `cd client && npx vite build` |
| Accessibility | axe: 0 violations in light, dark and at 360 px |
| Layout | no sideways scroll at 360 px |
| Contrast | text ≥ 4.5:1, large text and icons ≥ 3:1, borders ≥ 1.5:1 (`tests/theme-contrast.test.js`) |
| Console | 0 errors and 0 failed API calls on the page (`node scripts/site/crawl.cjs`) |
| Security | `npm audit --omit=dev` and the client audit: 0 high or critical |
| Data | no invented numbers; sample data is labelled |
| Libraries | free licence checked, version at least two weeks old, pinned |

## Before merging a page

1. Screenshot it in light and dark at 1440 px and 360 px.
2. Look at it honestly against this page. Fix anything that fails.
3. Check every state: loading, empty, error, long text, many items.
4. Use it with the keyboard only.
