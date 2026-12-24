import type { PackArrange, PackBreak } from './pack'
import { swap } from './swap'

/*
 * The Java track's programs (pl-java-*). Every one is a Main class with the
 * same few lines around it; these write those lines, so a page shows only
 * what its idea needs and the wrong version of a program can never drift away
 * from its repaired one.
 */

const indent = (code: string, by: string) => code.replace(/^(?=.)/gm, by)
const IN = ' '.repeat(8)

export interface JavaParts {
  /** What it imports: 'util.List util.function.Function' (the leading java. is added). */
  uses?: string
  /** Classes, records and interfaces, written above Main. */
  types?: string
  /** Methods and fields of Main, written above main. */
  helpers?: string
}

/** A whole program; `body` holds the lines of main, starting at the left edge. */
export function java(body: string, { uses = '', types = '', helpers = '' }: JavaParts = {}): string {
  const imports = uses.split(/\s+/).filter(Boolean).map((u) => `import java.${u};\n`).join('')
  return [
    imports && `${imports}\n`,
    types && `${types.trimEnd()}\n\n`,
    'public class Main {\n',
    helpers && `${indent(helpers.trimEnd(), '    ')}\n\n`,
    `    public static void main(String[] args) {\n${indent(body.trimEnd(), IN)}\n    }\n}\n`,
  ].join('')
}

/**
 * A mistake: the wrong program, a piece of its wrong line (or of each line
 * that is a fair answer), the changes that repair it, and what happens.
 */
export function mistake(code: string, at: string | string[], repair: [from: string, to: string][], b: Omit<PackBreak, 'code' | 'line' | 'fix'>): PackBreak {
  const lines = code.split('\n')
  const line = [at].flat().map((piece) => {
    const found = lines.flatMap((l, i) => (l.includes(piece) ? [i + 1] : []))
    if (found.length !== 1) throw new Error(`mistake: ${JSON.stringify(piece)} is on ${found.length} lines, not one`)
    return found[0]
  })
  return { ...b, code, line, fix: swap(code, ...repair) }
}

/** Lines of main to put in order; `first` and `last` are lines of main that stay in place around them. */
export function arrange(lines: string[], out: string, { first = '', last = '', free, ...parts }: JavaParts & { first?: string; last?: string; free?: number[][] } = {}): PackArrange {
  const [before, after] = java(`${first && `${first.trimEnd()}\n`}@@\n${last}`, parts).split(`${IN}@@\n`)
  return { before: before.trimEnd(), lines: lines.map((l) => IN + l), after: after.trimEnd(), out, ...(free ? { free } : {}) }
}
