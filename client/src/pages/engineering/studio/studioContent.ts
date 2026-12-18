/*
  What the lesson studio reads (P10): both courses (the real one under
  content/engineering and the fixture one the tests and the preview use),
  the fixture lesson broken on purpose (tests/fixtures/engineering/broken:
  every check of the lesson runner must fail on it), each lesson's English text as written (for the editor) and the key events
  stored when it was verified (key-events.json, RISKS.md R22).
*/
import { courseSource, type CourseSource } from '@/engineering/lesson/content'
import type { RunChecks } from '@/engineering/lesson/deeper'
import type { VariantModule } from '@/engineering/variants/variants'
import type { Lesson, Placement } from '@/engineering/lesson/rules'
import type { KeyEvents } from '@/engineering/rig/keyEvents'
import { course } from '../player/courseContent'
import { fixtureCourse } from '../preview/fixtureContent'

export type SourceId = 'course' | 'fixture' | 'broken'

/** The fixture lesson broken on purpose (one fault per check of the lesson runner; never fix it). */
const brokenCourse = courseSource({
  lessons: import.meta.glob<Lesson>('../../../../../tests/fixtures/engineering/broken/*/*/lesson.json', { eager: true, import: 'default' }),
  texts: import.meta.glob<string>('../../../../../tests/fixtures/engineering/broken/*/*/*.md', { query: '?raw', import: 'default' }),
  code: import.meta.glob<string>('../../../../../tests/fixtures/engineering/broken/*/*/code/*', { query: '?raw', import: 'default' }),
  scenes: import.meta.glob<Record<string, unknown>>('../../../../../tests/fixtures/engineering/broken/*/*/scenes.ts'),
  deeper: import.meta.glob<RunChecks>('../../../../../tests/fixtures/engineering/broken/*/*/deeper.ts'),
  variants: import.meta.glob<VariantModule>('../../../../../tests/fixtures/engineering/broken/*/*/variants.ts'),
  placements: {} as Record<string, Placement>,
  placementTexts: {},
})

const raw = {
  course: import.meta.glob<string>('../../../../../content/engineering/*/*/en.md', { query: '?raw', import: 'default' }),
  fixture: import.meta.glob<string>('../../../../../tests/fixtures/engineering/content/*/*/en.md', { query: '?raw', import: 'default' }),
  broken: import.meta.glob<string>('../../../../../tests/fixtures/engineering/broken/*/*/en.md', { query: '?raw', import: 'default' }),
}
const keys = {
  course: import.meta.glob<KeyEvents>('../../../../../content/engineering/*/*/key-events.json', { import: 'default' }),
  fixture: import.meta.glob<KeyEvents>('../../../../../tests/fixtures/engineering/content/*/*/key-events.json', { import: 'default' }),
  broken: import.meta.glob<KeyEvents>('../../../../../tests/fixtures/engineering/broken/*/*/key-events.json', { import: 'default' }),
}

export const SOURCES: Record<SourceId, CourseSource> = { course, fixture: fixtureCourse, broken: brokenCourse }
export const SOURCE_IDS: SourceId[] = ['course', 'fixture', 'broken']
export const isSource = (s: string | undefined): s is SourceId => (SOURCE_IDS as string[]).includes(s ?? '')

/** The file under a glob that belongs to this lesson ("…/<module>/<NN>-<slug>/<name>"). */
function pick<T>(map: Record<string, () => Promise<T>>, lesson: Lesson): (() => Promise<T>) | null {
  const n = lesson.id.split('-')[1]
  const hit = Object.keys(map).find((f) => {
    const parts = f.split('/')
    return parts.at(-3) === lesson.module && parts.at(-2) === `${n}-${lesson.slug}`
  })
  return hit ? map[hit]! : null
}

/** The lesson's English text as written, or null. */
export async function rawText(source: SourceId, lesson: Lesson): Promise<string | null> {
  const load = pick(raw[source], lesson)
  return load ? load() : null
}

/** The key events stored when the lesson was verified, or null. */
export async function storedKeyEvents(source: SourceId, lesson: Lesson): Promise<KeyEvents | null> {
  const load = pick(keys[source], lesson)
  return load ? load() : null
}

/** The studio's own address of a lesson. */
export const studioHref = (source: SourceId, lesson: Pick<Lesson, 'id' | 'slug'>, tab?: string): string => `/engineering-studio/${source}/${lesson.id}-${lesson.slug}${tab ? `?tab=${tab}` : ''}`

/** When a lesson must be checked again (RISKS.md R14): 12 months after it was verified, 6 for Module 12 (AI). */
export function verifyDue(lesson: Pick<Lesson, 'module' | 'verified'>): Date | null {
  const d = new Date(`${lesson.verified}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return null
  d.setUTCMonth(d.getUTCMonth() + (lesson.module.startsWith('12-') ? 6 : 12))
  return d
}
