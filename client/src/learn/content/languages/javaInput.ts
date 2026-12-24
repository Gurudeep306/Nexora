import { oneOf } from './own'

/*
 * What the reader typed into an animation of the Java track, exactly, or an
 * error that says what to type (see own.ts). These are for inputs that land in
 * the code beside the picture, so they have to be as Java wants them.
 */

/** One of a few names; Java cares about capitals, so the page does too. */
export function exact<T extends string>(v: unknown, all: readonly T[]): T {
  const hit = oneOf(v, all)
  if (String(v).trim() !== hit) throw new Error(`Java cares about capitals. Type ${hit}.`)
  return hit
}

/** Words split by spaces: at least `least`, at most `most`, each of up to `long` letters or digits. */
export function words(v: unknown, least: number, most: number, long = 6): string[] {
  const w = String(v ?? '').trim().split(/\s+/).filter(Boolean)
  const many = least === most ? `${most} word${most === 1 ? '' : 's'}` : `${least} to ${most} words`
  const fits = new RegExp(`^[\\p{L}\\p{M}\\d]{1,${long}}$`, 'u')
  if (w.length < least || w.length > most || !w.every((x) => fits.test(x))) throw new Error(`Type ${many} of up to ${long} letters${most === 1 ? '' : ', with spaces between them'}.`)
  return w
}

/** The same list, if nothing is in it twice. */
export function different<T>(list: T[], why: string): T[] {
  if (new Set(list).size < list.length) throw new Error(why)
  return list
}
