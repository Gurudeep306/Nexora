/*
  The hub's one primary action for this learner (phase P30; PRESENTATION.md §5):
  "Follow your request" for someone new (lesson 00-01, once it is open),
  "Continue" for someone returning, else the first open lesson.
*/
import type { Translator } from '@/engineering/i18n/t'
import type { NextStep, Station } from './curriculum'

/** The lesson the hub's primary action opens for someone new (CURRICULUM.md: 00-01, your own request). */
const FOLLOW = '00-01'

export function primaryOf(t: Translator, next: NextStep, stations: readonly Station[]): { label: string; href: string } | null {
  const follow = stations.flatMap((s) => s.lessons).find((l) => l.id === FOLLOW && l.href)
  if ((next.kind === 'start' || next.kind === 'none') && follow) return { label: t('eng.ui.hub.follow'), href: follow.href! }
  if (next.kind === 'continue') return { label: t('eng.ui.hub.continue'), href: next.lesson.href! }
  if (next.kind === 'start' || next.kind === 'next') return { label: t('eng.ui.hub.start'), href: next.lesson.href! }
  return null
}

