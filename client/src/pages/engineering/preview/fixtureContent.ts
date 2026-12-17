/*
  The staff preview's content: the fixture lesson 02-01 and the fixture
  placement check of 02-http (tests/fixtures/engineering/content), loaded
  the same way as the real course (player/courseContent.ts), so the preview
  runs the real player on real files before any lesson is published.
*/
import { courseSource, type ContentGlobs } from '@/engineering/lesson/content'
import type { Lesson, Placement } from '@/engineering/lesson/rules'
import type { RunChecks } from '@/engineering/lesson/deeper'
import type { VariantModule } from '@/engineering/variants/variants'

const globs: ContentGlobs = {
  lessons: import.meta.glob<Lesson>('../../../../../tests/fixtures/engineering/content/*/*/lesson.json', { eager: true, import: 'default' }),
  texts: import.meta.glob<string>('../../../../../tests/fixtures/engineering/content/*/*/*.md', { query: '?raw', import: 'default' }),
  code: import.meta.glob<string>('../../../../../tests/fixtures/engineering/content/*/*/code/*', { query: '?raw', import: 'default' }),
  scenes: import.meta.glob<Record<string, unknown>>('../../../../../tests/fixtures/engineering/content/*/*/scenes.ts'),
  deeper: import.meta.glob<RunChecks>('../../../../../tests/fixtures/engineering/content/*/*/deeper.ts'),
  variants: import.meta.glob<VariantModule>('../../../../../tests/fixtures/engineering/content/*/*/variants.ts'),
  placements: import.meta.glob<Placement>('../../../../../tests/fixtures/engineering/content/*/placement/placement.json', { eager: true, import: 'default' }),
  placementTexts: import.meta.glob<string>('../../../../../tests/fixtures/engineering/content/*/placement/*.md', { query: '?raw', import: 'default' }),
}

export const fixtureCourse = courseSource(globs)
