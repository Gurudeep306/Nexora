/*
  The one keymap (docs/redesign/02-shell.md §7): every key the shell binds,
  with its label and group, so the "?" sheet, ⌘K rows and the real handlers
  can never disagree. Pages' own keys come from the voice Action Graph
  (each action's `keys`) and are shown under "This page".

  `keys` uses tinykeys 3 syntax (MIT): "$mod" is ⌘ on Apple and Ctrl
  elsewhere; a space makes a sequence ("g h"). `single` marks a binding with
  no modifier: those stop when the person turns single-letter shortcuts off
  (WCAG 2.1.4; GitHub's pattern) and never fire while typing.

  `owner: 'elsewhere'` keys are handled by their own part (⌘K by the
  palette, ⌘J by the Ask panel, Alt+M by the mic) and listed here only so
  the sheet shows them. Pure: tests/keymap.test.js reads it.
*/
import { AREAS, PLACES } from '../nav.ts'

export type KeyGroup = 'General' | 'Go to'
export type KeyScope = 'global' | 'exam'

export interface Binding {
  id: string
  /** tinykeys key strings; any of them triggers the binding. */
  keys: string[]
  /** What the person sees, key caps in order ("G", "H"). */
  caps: string[]
  label: string
  group: KeyGroup
  scope: KeyScope
  single: boolean
  owner: 'shell' | 'elsewhere'
  /** Staff only (Admin). */
  staff?: boolean
}

const g = (letter: string) => [`g ${letter}`]

/** The general keys, in the sheet's order. */
export const GENERAL: Binding[] = [
  { id: 'palette', keys: ['$mod+k'], caps: ['$mod', 'K'], label: 'Search and commands', group: 'General', scope: 'global', single: false, owner: 'elsewhere' },
  { id: 'palette-slash', keys: ['/'], caps: ['/'], label: 'Search', group: 'General', scope: 'global', single: true, owner: 'elsewhere' },
  { id: 'ask', keys: ['$mod+j'], caps: ['$mod', 'J'], label: 'Ask Guru', group: 'General', scope: 'global', single: false, owner: 'elsewhere' },
  { id: 'sidebar', keys: ['$mod+Backslash', '$mod+\\'], caps: ['$mod', '\\'], label: 'Show or hide the sidebar', group: 'General', scope: 'global', single: false, owner: 'shell' },
  { id: 'sidebar-bracket', keys: ['['], caps: ['['], label: 'Show or hide the sidebar (not on reading pages)', group: 'General', scope: 'global', single: true, owner: 'shell' },
  { id: 'call-mute', keys: ['$mod+d'], caps: ['$mod', 'D'], label: 'Mute or unmute the call you are in', group: 'General', scope: 'global', single: false, owner: 'shell' },
  { id: 'regions', keys: ['F6'], caps: ['F6'], label: 'Move between sidebar, page and panel', group: 'General', scope: 'global', single: false, owner: 'shell' },
  { id: 'mic', keys: ['Alt+m'], caps: ['Alt', 'M'], label: 'Voice command', group: 'General', scope: 'global', single: false, owner: 'elsewhere' },
  { id: 'sheet', keys: ['Shift+?', '?'], caps: ['?'], label: 'This list of shortcuts', group: 'General', scope: 'global', single: true, owner: 'shell' },
  { id: 'undo', keys: ['$mod+z'], caps: ['$mod', 'Z'], label: 'Undo the last change', group: 'General', scope: 'global', single: false, owner: 'elsewhere' },
]

/** "g <key>" for the eight areas and the other places (§1.4), straight from the nav model. */
export const GO_TO: Binding[] = [
  ...AREAS.map(
    (a): Binding => ({
      id: `go:${a.id}`,
      keys: g(a.go),
      caps: ['G', a.go.toUpperCase()],
      label: a.goTo ? 'Messages' : a.label,
      group: 'Go to',
      scope: 'global',
      single: true,
      owner: 'shell',
    }),
  ),
  ...PLACES.map(
    (p): Binding => ({
      id: `go:${p.id}`,
      keys: g(p.go),
      caps: ['G', p.go.toUpperCase()],
      label: p.label,
      group: 'Go to',
      scope: 'global',
      single: true,
      owner: 'shell',
      staff: p.staffOnly,
    }),
  ),
]

export const KEYMAP: Binding[] = [...GENERAL, ...GO_TO]

/** Where a "go:" binding goes. */
export function goTarget(id: string): string | null {
  const key = id.replace(/^go:/, '')
  const area = AREAS.find((a) => a.id === key)
  if (area) return area.goTo ?? area.to
  return PLACES.find((p) => p.id === key)?.to ?? null
}

/** The bindings that work now: single keys off drops every single binding; in a test only exam keys. */
export function activeBindings(opts: { singleKeys: boolean; exam: boolean; staff: boolean }): Binding[] {
  return KEYMAP.filter((b) => (opts.exam ? b.scope === 'exam' : true) && (opts.singleKeys || !b.single) && (opts.staff || !b.staff))
}

/** Key caps for this platform: "$mod" becomes ⌘ or Ctrl. */
export function capsFor(caps: string[], mac: boolean): string[] {
  return caps.map((c) => (c === '$mod' ? (mac ? '⌘' : 'Ctrl') : c === 'Alt' && mac ? '⌥' : c))
}

/** Spoken form for screen readers: "Command K", "G then H". */
export function spokenKeys(caps: string[], mac: boolean, sequence = false): string {
  const words = caps.map((c) => (c === '$mod' ? (mac ? 'Command' : 'Control') : c === '\\' ? 'Backslash' : c === '?' ? 'Question mark' : c === '/' ? 'Slash' : c === '[' ? 'Left bracket' : c))
  return words.join(sequence ? ' then ' : ' ')
}

/** Focus is somewhere a single key is text: fields, editors, the board (§7 typing guard). */
export function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el || typeof el.closest !== 'function') return false
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || !!el.closest('.monaco-editor, .cm-editor, [data-board]')
}
