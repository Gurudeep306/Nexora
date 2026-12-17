/*
  A course's content as the lesson page reads it (CONTRACTS.md C6): each
  lesson's lesson.json, its language files, its code, its scenes, its
  deeper.ts and its variants.ts, plus each module's placement check.

  A source is built from Vite's import.meta.glob maps (lesson/source.ts for
  the real course, the staff preview for the fixture lesson), so lessons are
  split into their own chunks: the page loads one lesson, never the course.
*/
import { parseBlocks } from './blocks.ts'
import type { Lesson, Placement } from './rules.ts'
import type { RunChecks } from './deeper.ts'
import type { SceneDef } from './scene.ts'
import type { VariantModule } from '../variants/variants.ts'

type Lazy<T> = () => Promise<T>

/** The glob maps a source reads (keys are file paths ending in the content's own layout). */
export interface ContentGlobs {
  /** <module>/<lesson>/lesson.json, eager (small; the list and the routes need every one) */
  lessons: Record<string, Lesson>
  /** <module>/<lesson>/<lang>.md, raw text */
  texts: Record<string, Lazy<string>>
  /** <module>/<lesson>/code/<file>, raw text */
  code: Record<string, Lazy<string>>
  /** <module>/<lesson>/scenes.ts */
  scenes: Record<string, Lazy<Record<string, unknown>>>
  /** <module>/<lesson>/deeper.ts */
  deeper: Record<string, Lazy<RunChecks>>
  /** <module>/<lesson>/variants.ts: the check's seeded variants (VALUE.md V2) */
  variants: Record<string, Lazy<VariantModule>>
  /** <module>/placement/placement.json, eager */
  placements: Record<string, Placement>
  /** <module>/placement/<lang>.md, raw text */
  placementTexts: Record<string, Lazy<string>>
}

/** One lesson, ready for the player. */
export interface LessonBundle {
  lesson: Lesson
  /** the language shown (English when the lesson has no text in the asked one) */
  lang: string
  blocks: Record<string, string>
  /** code and support files by their lesson.json path ("code/server.js") */
  files: Record<string, string>
  scenes: Record<string, SceneDef>
  deeper?: RunChecks
  /** the lesson's variants.ts, when its check has seeded variants */
  variants?: VariantModule
}

export interface PlacementBundle {
  placement: Placement
  blocks: Record<string, string>
}

/** A lesson in the list: its id, address part, module and title. */
export interface LessonEntry {
  lesson: Lesson
  title: string | null
}

export interface CourseSource {
  /** every lesson, in id order */
  lessons(): Lesson[]
  /** a lesson by its address part ("02-01-refresh-warning") */
  find(path: string): Lesson | null
  load(lesson: Lesson, lang: string): Promise<LessonBundle>
  /** the titles of a module's lessons (their language files are loaded for it) */
  titles(module: string, lang: string): Promise<Record<string, string>>
  placement(module: string, lang: string): Promise<PlacementBundle | null>
}

/** "…/02-http/01-refresh-warning/lesson.json" → "02-http/01-refresh-warning"; moduleOf("…/02-http/placement/placement.json") → "02-http" */
const folderOf = (file: string): string => file.split('/').slice(-3, -1).join('/')
const moduleOf = (file: string): string => file.split('/').slice(-3, -2)[0]!

/** Scenes are any export with a views list (the checker reads the same shape). */
function scenesOf(mod: Record<string, unknown>): Record<string, SceneDef> {
  const out: Record<string, SceneDef> = {}
  for (const [name, v] of Object.entries(mod)) if (v && typeof v === 'object' && Array.isArray((v as SceneDef).views)) out[name] = v as SceneDef
  return out
}

export function courseSource(g: ContentGlobs): CourseSource {
  const byFolder = new Map<string, { lesson: Lesson; base: string }>()
  for (const [file, lesson] of Object.entries(g.lessons)) byFolder.set(folderOf(file), { lesson, base: file.slice(0, -'lesson.json'.length) })
  const list = [...byFolder.values()].sort((a, b) => a.lesson.id.localeCompare(b.lesson.id))
  const baseOf = (lesson: Lesson) => list.find((x) => x.lesson.id === lesson.id)!.base
  const text = async (map: Record<string, Lazy<string>>, base: string, lang: string): Promise<{ lang: string; text: string } | null> => {
    const want = map[`${base}${lang}.md`]
    if (want) return { lang, text: await want() }
    const en = map[`${base}en.md`]
    return en ? { lang: 'en', text: await en() } : null
  }
  return {
    lessons: () => list.map((x) => x.lesson),
    find: (path) => list.find((x) => `${x.lesson.id}-${x.lesson.slug}` === path)?.lesson ?? null,
    async load(lesson, lang) {
      const base = baseOf(lesson)
      const t = await text(g.texts, base, lang)
      const files: Record<string, string> = {}
      await Promise.all(
        [...lesson.code, ...(lesson.support ?? [])].map(async (f) => {
          const load = g.code[`${base}${f}`]
          if (load) files[f] = await load()
        }),
      )
      const scenesMod = g.scenes[`${base}scenes.ts`]
      const deeperMod = g.deeper[`${base}deeper.ts`]
      const variantsMod = g.variants[`${base}variants.ts`]
      return {
        lesson,
        lang: t?.lang ?? 'en',
        blocks: t ? parseBlocks(t.text).blocks : {},
        files,
        scenes: scenesMod ? scenesOf(await scenesMod()) : {},
        deeper: deeperMod ? await deeperMod() : undefined,
        variants: variantsMod ? await variantsMod() : undefined,
      }
    },
    async titles(module, lang) {
      const out: Record<string, string> = {}
      await Promise.all(
        list
          .filter((x) => x.lesson.module === module)
          .map(async (x) => {
            const t = await text(g.texts, x.base, lang)
            const title = t ? parseBlocks(t.text).blocks.title?.trim() : undefined
            if (title) out[x.lesson.id] = title
          }),
      )
      return out
    },
    async placement(module, lang) {
      const entry = Object.entries(g.placements).find(([file]) => moduleOf(file) === module)
      if (!entry) return null
      const base = entry[0].slice(0, -'placement.json'.length)
      const t = await text(g.placementTexts, base, lang)
      return { placement: entry[1], blocks: t ? parseBlocks(t.text).blocks : {} }
    },
  }
}
