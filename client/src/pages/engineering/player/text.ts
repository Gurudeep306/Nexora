/** A lesson's text blocks, by marker (lesson/blocks.ts). */
export type Blocks = Readonly<Record<string, string>>

/** One line of a block, as plain text (an option, a title). */
export const line = (text: string | undefined) => (text ?? '').trim()
