/*
  Keyboard shortcuts as people read them (docs/redesign/01 §11.14).

    formatKey('$mod+k')        → { keys: ['⌘', 'K'], label: 'Command K' }   on a Mac
                               → { keys: ['Ctrl', 'K'], label: 'Control K' } elsewhere
    formatKey('shift+enter')   → { keys: ['⇧', '↵'], … } / { keys: ['Shift', 'Enter'], … }

  `$mod` is ⌘ on Apple devices and Ctrl elsewhere (the tinykeys convention).
  Plain TypeScript with no imports, so tests read it directly.
*/

export interface FormattedKey {
  /** One entry per <Kbd>. */
  keys: string[]
  /** What a screen reader says. */
  label: string
}

export function isApple(platform?: string): boolean {
  const p = platform ?? (typeof navigator !== 'undefined' ? ((navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? '') : '')
  return /mac|iphone|ipad|ipod/i.test(p)
}

const MAC: Record<string, [string, string]> = {
  mod: ['⌘', 'Command'], meta: ['⌘', 'Command'], cmd: ['⌘', 'Command'],
  shift: ['⇧', 'Shift'], alt: ['⌥', 'Option'], option: ['⌥', 'Option'],
  ctrl: ['⌃', 'Control'], control: ['⌃', 'Control'],
  enter: ['↵', 'Return'], return: ['↵', 'Return'], backspace: ['⌫', 'Delete'],
  escape: ['⎋', 'Escape'], esc: ['⎋', 'Escape'],
}
const OTHER: Record<string, [string, string]> = {
  mod: ['Ctrl', 'Control'], ctrl: ['Ctrl', 'Control'], control: ['Ctrl', 'Control'], meta: ['Win', 'Windows'],
  shift: ['Shift', 'Shift'], alt: ['Alt', 'Alt'], option: ['Alt', 'Alt'],
  enter: ['Enter', 'Enter'], return: ['Enter', 'Enter'], backspace: ['Backspace', 'Backspace'],
  escape: ['Esc', 'Escape'], esc: ['Esc', 'Escape'],
}
const COMMON: Record<string, [string, string]> = {
  space: ['Space', 'Space'], tab: ['Tab', 'Tab'],
  arrowup: ['↑', 'Up'], arrowdown: ['↓', 'Down'], arrowleft: ['←', 'Left'], arrowright: ['→', 'Right'],
  up: ['↑', 'Up'], down: ['↓', 'Down'], left: ['←', 'Left'], right: ['→', 'Right'],
  '\\': ['\\', 'Backslash'], '/': ['/', 'Slash'], '?': ['?', 'Question mark'], '[': ['[', 'Left bracket'], ']': [']', 'Right bracket'],
}

export function formatKey(combo: string, platform?: string): FormattedKey {
  const table = isApple(platform) ? MAC : OTHER
  const parts = combo.split('+').map((p) => p.trim()).filter(Boolean)
  const keys: string[] = []
  const words: string[] = []
  for (const raw of parts) {
    const k = raw.replace(/^\$/, '').toLowerCase()
    const hit = table[k] ?? COMMON[k]
    if (hit) {
      keys.push(hit[0])
      words.push(hit[1])
    } else {
      const shown = raw.length === 1 ? raw.toUpperCase() : raw[0].toUpperCase() + raw.slice(1)
      keys.push(shown)
      words.push(shown)
    }
  }
  return { keys, label: words.join(' ') }
}
