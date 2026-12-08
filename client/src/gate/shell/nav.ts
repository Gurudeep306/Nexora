import { GATE_ROUTES } from '@/gate/api'
import type { IconName } from '@/components/icon/Icon'

export interface GateNavItem {
  id: string
  label: string
  to: string
  icon: IconName
  hint: string
  /** Match nested routes (e.g. /gate/tests/:id). */
  prefix?: boolean
  /** Other pages that belong to this section (they and their sub-pages light this tab). */
  also?: string[]
}

/**
  Every GATE section, all in one row (no "More" menu). Pages that belong to a
  section light that section's tab instead of having their own: the question
  player belongs to Past questions, the full mock to Tests, the charts to
  Report, today's question (linked from Home) to Home.
*/
export const GATE_NAV: GateNavItem[] = [
  { id: 'home', label: 'Home', to: GATE_ROUTES.home, icon: 'home', hint: 'Your plan, progress and the daily question' },
  { id: 'pyqs', label: 'Past questions', to: GATE_ROUTES.pyqs, icon: 'practice', hint: 'By subject, by paper or by kind', also: [GATE_ROUTES.practice] },
  { id: 'tests', label: 'Tests', to: GATE_ROUTES.tests, icon: 'timer', hint: 'Custom, sectional and full mock tests', prefix: true, also: [GATE_ROUTES.cbt] },
  { id: 'review', label: 'Review', to: GATE_ROUTES.review, icon: 'brain', hint: 'Spaced repetition queue' },
  { id: 'report', label: 'Report', to: GATE_ROUTES.report, icon: 'target', hint: 'Strengths, weak spots, the next marks', also: [GATE_ROUTES.analytics] },
  { id: 'syllabus', label: 'Syllabus', to: GATE_ROUTES.syllabus, icon: 'map', hint: 'Topics, mastery & PYQ trends' },
  { id: 'planner', label: 'Planner', to: GATE_ROUTES.planner, icon: 'calendar', hint: 'Week-by-week study plan' },
  { id: 'notebook', label: 'Notebook', to: GATE_ROUTES.notebook, icon: 'book', hint: 'Bookmarks, notes, mistakes' },
  { id: 'notes', label: 'Lessons', to: GATE_ROUTES.notes, icon: 'learn', hint: 'Your paper\'s subjects, chapter by chapter' },
  { id: 'leaderboard', label: 'Leaderboard', to: GATE_ROUTES.leaderboard, icon: 'trophy', hint: 'Weekly rankings' },
]

/** Pages with no tab of their own that belong to Home (Home links to them). */
const HOME_PAGES = [GATE_ROUTES.daily]

export function activeNavId(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/'
  let best: GateNavItem | undefined
  let bestLen = 0
  const under = (to: string) => path === to || (to !== GATE_ROUTES.home && path.startsWith(`${to}/`))
  for (const item of GATE_NAV) {
    for (const to of [item.to, ...(item.also ?? [])]) {
      if (under(to) && to.length > bestLen) {
        best = item
        bestLen = to.length
      }
    }
  }
  if (HOME_PAGES.some(under)) return 'home'
  return best?.id ?? 'home'
}
