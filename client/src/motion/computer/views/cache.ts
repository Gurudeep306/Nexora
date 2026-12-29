/*
  Computer Organisation, chapter 9: cache. The work is in ../cache/, what a cache
  does in ../rules/cache.ts; this is the table of views (docs/ui/computer-figures.md).
*/
import { view, type Views } from '../../compiler/view.ts'
import { backControls, backLesson, fieldControls, fieldsLesson, foldLesson, splitControls, splitLesson, wrapControls, wrapLesson, type BackData, type FieldsData, type FoldData, type SplitData, type WrapData } from '../cache/address.ts'
import { waysControl } from '../cache/common.ts'
import { circuitLesson, entryControls, entryLesson, type CircuitData, type EntryData } from '../cache/hardware.ts'
import { distance, kindsLesson, type Distance, type Kinds } from '../cache/kinds.ts'
import { twoControls, twoLesson, type TwoData } from '../cache/levels.ts'
import { arrayControls, arrayLesson, blocksLesson, varsControls, varsLesson, type ArrayData, type BlocksData, type VarsData } from '../cache/loops.ts'
import { compare, runControls, runLesson, type Compare, type Run } from '../cache/run.ts'
import { cutTask, guessTask, type CutData, type GuessData } from '../cache/tasks.ts'
import { averageControls, averageLesson, delayControls, delayLesson, levelControls, levelsLesson, mixControls, mixLesson, pieceControls, piecesLesson, targetControls, targetLesson, type AverageData, type DelayData, type LevelsData, type MixData, type PiecesData, type TargetData } from '../cache/time.ts'
import { writeControls, writeLesson, type Writes } from '../cache/writes.ts'
import { size, pickOne } from '../cache/common.ts'

const list = (tries: string[], label = 'Blocks asked for') => ({ kind: 'text' as const, key: 'list', label, tries, max: 60 })

export const views: Views = {
  /** A list of blocks (or words) played on a cache of any shape. */
  run: view<Run>({ controls: runControls, make: runLesson }),
  /** The same list under FIFO, LRU and the optimal rule. */
  compare: view<Compare>({ controls: (d) => [list(d.tries), ...(d.waysOf ? [{ ...waysControl(d.waysOf, d.ways, -1), label: 'Lines' }] : [])], make: compare }),
  /** How many different blocks came between two uses. */
  distance: view<Distance>({ controls: (d) => [list(d.tries), { kind: 'number', key: 'ways', label: 'Lines', min: 1, max: 6, value: d.ways }], make: distance }),
  /** First, capacity or conflict. */
  kinds: view<Kinds>({ controls: (d) => [list(d.tries), ...(d.waysOf ? [waysControl(d.waysOf, d.ways, d.lines)] : [])], make: kindsLesson }),
  /** Reads and writes, write back or write through. */
  writes: view<Writes>({ controls: writeControls, make: writeLesson }),
  /** One address cut into tag, index and offset. */
  split: view<SplitData>({ controls: splitControls, make: splitLesson }),
  /** The widths of the fields from the sizes. */
  fields: view<FieldsData>({ controls: fieldControls, make: fieldsLesson }),
  /** Backwards: ways, size, address or tag from the others. */
  back: view<BackData>({ controls: backControls, make: backLesson }),
  /** Blocks laid round and round over the lines. */
  wrap: view<WrapData>({ controls: wrapControls, make: wrapLesson }),
  /** Lines folded into sets. */
  fold: view<FoldData>({ controls: (d) => [{ kind: 'text', key: 'block', label: 'Block', tries: d.tries, max: 3 }], make: foldLesson }),
  /** A loop over an array. */
  array: view<ArrayData>({ controls: arrayControls, make: arrayLesson }),
  /** Variables that share lines. */
  vars: view<VarsData>({ controls: varsControls, make: varsLesson }),
  /** Misses against the size of a block, measured on a small program. */
  blocks: view<BlocksData>({ controls: (d) => [pickOne('size', 'Cache', d.sizes.map((n): [string, string] => [String(n), size(n)]), String(d.size))], make: blocksLesson }),
  /** Tags, comparators and the multiplexer of a two-way cache. */
  circuit: view<CircuitData>({ controls: (d) => [{ kind: 'text', key: 'addr', label: 'Address', tries: d.tries, max: 8 }], make: circuitLesson }),
  /** The bits beside the data. */
  entry: view<EntryData>({ controls: entryControls, make: entryLesson }),
  /** How long a hit takes. */
  delay: view<DelayData>({ controls: delayControls, make: delayLesson }),
  average: view<AverageData>({ controls: averageControls, make: averageLesson }),
  target: view<TargetData>({ controls: targetControls, make: targetLesson }),
  mix: view<MixData>({ controls: mixControls, make: mixLesson }),
  levels: view<LevelsData>({ controls: levelControls, make: levelsLesson }),
  pieces: view<PiecesData>({ controls: pieceControls, make: piecesLesson }),
  two: view<TwoData>({ controls: twoControls, make: twoLesson }),
  /** The reader says hit or miss, or who leaves. */
  guess: view<GuessData>({ task: guessTask }),
  /** The reader cuts an address. */
  cut: view<CutData>({ task: cutTask }),
}
