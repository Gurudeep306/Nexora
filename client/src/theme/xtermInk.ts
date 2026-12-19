/*
  The judge terminal in Nexora Ink (docs/redesign/01 §12.2 item 5): surface
  background, the text colours, and only the state hues for ANSI red, green,
  yellow and blue; magenta and cyan fall back to the second text grey.
*/
import type { ITheme } from '@xterm/xterm'
import { INK, INK_CODE, type InkMode } from './ink'

export function xtermInk(mode: InkMode): ITheme {
  const k = INK[mode]
  const c = INK_CODE[mode]
  return {
    background: c.background,
    foreground: k.text,
    cursor: k.text,
    cursorAccent: c.background,
    selectionBackground: k.selection,
    black: k.surface3, brightBlack: k.text3,
    white: k.text2, brightWhite: k.text,
    red: k.err, brightRed: k.err,
    green: k.ok, brightGreen: k.ok,
    yellow: k.warn, brightYellow: k.warn,
    blue: k.link, brightBlue: k.link,
    magenta: k.text2, brightMagenta: k.text2,
    cyan: k.text2, brightCyan: k.text2,
  }
}
