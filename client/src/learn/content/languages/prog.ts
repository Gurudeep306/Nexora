/** A lab program written as it appears in the editor: backslashes stay as typed, the first newline goes. */
export const prog = (s: TemplateStringsArray, ...parts: string[]) => String.raw(s, ...parts).replace(/^\n/, '')

/** A backtick inside a `prog` program (JavaScript template literals, Go raw strings): write `${BT}`. */
export const BT = '`'
