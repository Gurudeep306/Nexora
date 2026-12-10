/** A lab program written as it appears in the editor: backslashes stay as typed, the first newline goes. */
export const prog = (s: TemplateStringsArray) => String.raw(s).replace(/^\n/, '')
