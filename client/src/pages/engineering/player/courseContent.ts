/*
  The course's content as the site loads it (lesson/content.ts): Vite's
  glob maps over content/engineering. lesson.json and placement.json are
  read up front (small); text, code, scenes and deeper.ts load per lesson.
*/
import { courseSource, type ContentGlobs } from '@/engineering/lesson/content'
import type { Lesson, Placement } from '@/engineering/lesson/rules'
import type { RunChecks } from '@/engineering/lesson/deeper'
import type { VariantModule } from '@/engineering/variants/variants'

const globs: ContentGlobs = {
  lessons: import.meta.glob<Lesson>('../../../../../content/engineering/*/*/lesson.json', { eager: true, import: 'default' }),
  texts: import.meta.glob<string>('../../../../../content/engineering/*/*/*.md', { query: '?raw', import: 'default' }),
  code: import.meta.glob<string>('../../../../../content/engineering/*/*/code/*', { query: '?raw', import: 'default' }),
  scenes: import.meta.glob<Record<string, unknown>>('../../../../../content/engineering/*/*/scenes.ts'),
  deeper: import.meta.glob<RunChecks>('../../../../../content/engineering/*/*/deeper.ts'),
  variants: import.meta.glob<VariantModule>('../../../../../content/engineering/*/*/variants.ts'),
  placements: import.meta.glob<Placement>('../../../../../content/engineering/*/placement/placement.json', { eager: true, import: 'default' }),
  placementTexts: import.meta.glob<string>('../../../../../content/engineering/*/placement/*.md', { query: '?raw', import: 'default' }),
}

export const course = courseSource(globs)
