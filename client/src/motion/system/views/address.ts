/* Nexora Motion, system: how a program's addresses become places in memory. Rules in ../rules/, held to a second engine (tests/system-rules.test.js). */
import { view, type Views } from '../../compiler/view.ts'
import { average, controls as hits, type Times } from '../address/average.ts'
import { controls, fit, type Told } from '../address/fit.ts'
import { controls as cuts, levels, type Cut } from '../address/levels.ts'
import { controls as bits, pages, type Paged } from '../address/pages.ts'
import { controls as asks, reverse, type Turned } from '../address/reverse.ts'
import { controls as parts, segments, type Parts } from '../address/segments.ts'
import { buffer, controls as touches, type Kept } from '../address/tlb.ts'

export const views: Views = {
  /** One hole for each program: a rule chooses it, or the reader. */
  fit: view<Told>({ controls, make: fit }),
  /** One access through the segment table, with every check. */
  segments: view<Parts>({ controls: parts, make: segments }),
  /** An address whose bits the reader flips, through the page table. */
  pages: view<Paged>({ controls: bits, make: pages }),
  /** The TLB over a run of touches, with a change of process. */
  tlb: view<Kept>({ controls: touches, make: buffer }),
  /** The average time of an access for a hit ratio and a depth. */
  average: view<Times>({ controls: hits, make: average }),
  /** Page tables in levels: only the tables that are needed. */
  levels: view<Cut>({ controls: cuts, make: levels }),
  /** The inverted table, searched line by line or with a hash. */
  reverse: view<Turned>({ controls: asks, make: reverse }),
}
