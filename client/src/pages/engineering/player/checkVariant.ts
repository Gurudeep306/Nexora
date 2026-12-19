/*
  The check's seeded variant on the lesson page (VALUE.md V2, CONTRACTS.md C6
  and C7). Signed in, the server says which try this is and gives its values;
  on this device, the page draws the variant itself from the device's own
  seed and works out its answers with the same generator the server uses.
  Each try of the check gets a new variant.
*/
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { LessonBundle } from '@/engineering/lesson/content'
import type { DeeperEngines } from '@/engineering/lesson/deeper'
import { fillBlocks, hasVariants, makeVariant, type Values } from '@/engineering/variants/variants'
import type { AnsweredVariant, ProgressStore } from './store'

export interface CheckVariantState {
  /** false when the lesson's check is the same for everyone */
  varies: boolean
  /** the variant to show, once ready */
  variant: (AnsweredVariant & { values: Values }) | null
  failed: boolean
  /** the language file's blocks with the variant's values filled in */
  blocks: Record<string, string>
  /** load the next try's variant (after a try, on "Try again") */
  next(): void
}

const NO_BLOCKS: Record<string, string> = {}

/** The bundle may still be loading (null): the hook runs before the page knows its lesson's text. */
export function useCheckVariant(store: ProgressStore, bundle: LessonBundle | null, engines: DeeperEngines): CheckVariantState {
  const lesson = bundle?.lesson
  const varies = !!lesson && hasVariants(lesson.params, lesson.check)
  const [turn, setTurn] = useState(0)
  const [state, setState] = useState<{ key: string; variant: CheckVariantState['variant']; failed: boolean }>({ key: '', variant: null, failed: false })
  const key = `${store.where}:${lesson?.id}:${lesson?.version}:${turn}`
  useEffect(() => {
    if (!varies || !bundle || !lesson) return
    let live = true
    store
      .variant(lesson)
      .then(async (ref) => {
        if (ref.values) return { n: ref.n, seed: ref.seed, values: ref.values }
        // on this device: the same generator as the server, with this device's seed
        const v = await makeVariant({ params: lesson.params, questions: lesson.check, module: bundle.variants, blocks: bundle.blocks, engines, files: bundle.files, seed: ref.seed })
        // the seed as drawn (the server's join makes the same variant from it, refused tries and all)
        return { n: ref.n, seed: ref.seed, values: v.values, answers: v.answers }
      })
      .then(
        (variant) => live && setState({ key, variant, failed: false }),
        () => live && setState({ key, variant: null, failed: true }),
      )
    return () => {
      live = false
    }
  }, [varies, store, lesson, bundle, engines, key])
  const ready = state.key === key ? state : null
  const blocks = useMemo(() => (!bundle ? NO_BLOCKS : ready?.variant ? fillBlocks(bundle.blocks, ready.variant.values, bundle.lang) : bundle.blocks), [bundle, ready])
  const next = useCallback(() => setTurn((n) => n + 1), [])
  return { varies, variant: ready?.variant ?? null, failed: !!ready?.failed, blocks, next }
}
