/* The sidebar's toggle keys as shown in tooltips (02-shell.md §3). */
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

export const TOGGLE_KEYS = isMac ? '⌘\\' : 'Ctrl \\'
export const PALETTE_KEYS = isMac ? '⌘K' : 'Ctrl K'
export const ASK_KEYS = isMac ? '⌘J' : 'Ctrl J'
