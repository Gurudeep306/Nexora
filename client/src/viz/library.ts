import { validateVizSpec, type VizSpec, type VizStep } from './schema.ts'
import { compileScript } from './studio/script.ts'
import { TEMPLATES, templateSpec } from './studio/templates.ts'

/** Generate the teaching steps from the actual algorithm, including misses. */
export function binarySearchAnimation(values: number[], target: number): VizSpec {
  if (!values.length || values.length > 16 || !values.every((value, index) => Number.isFinite(value) && (index === 0 || value >= values[index - 1]))) {
    throw new Error('Provide 1–16 finite values in sorted ascending order.')
  }
  if (!Number.isFinite(target)) throw new Error('The target must be finite.')
  const cell = 48, gap = 12, x = 32, y = 128
  const width = Math.max(360, x * 2 + values.length * (cell + gap) - gap)
  const spec = animationFromScript(`title "Binary search for ${target}"
canvas ${width} 300
motion smooth duration=580 stagger=24
intro "Search for ${target} in ${values.length} sorted values."
array a x=${x} y=${y} cell=${cell} gap=${gap} values=${JSON.stringify(values.map(String))}
pointer lo on=a0 label=lo side=bottom
pointer hi on=a${values.length - 1} label=hi side=bottom
pointer mid on=a${Math.floor((values.length - 1) / 2)} label=mid
`)
  let lo = 0, hi = values.length - 1
  const steps: VizStep[] = []
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    const value = values[mid]
    const found = value === target
    steps.push({
      caption: `Compare ${target} with ${value} at index ${mid}${found ? ': found.' : '.'}`,
      explain: {
        heading: found ? 'Target found' : 'Compare the midpoint',
        what: `lo = ${lo}, hi = ${hi}, mid = ${mid}. The middle value is ${value}.`,
        why: found ? 'Equality ends the search immediately.' : 'Sorted order determines which half can still contain the target.',
        key: 'mid = floor((lo + hi) / 2)',
      },
      patches: [
        { id: 'midText', set: { x: x + mid * (cell + gap) + cell / 2 } },
        { id: 'midArrow', set: { to: `a${mid}` } },
        { id: `a${mid}`, set: { tone: found ? 'success' : 'accent', fill: found ? 'success' : 'accent' } },
      ],
    })
    if (found) break
    const left = target < value
    const removed = Array.from({ length: left ? hi - mid + 1 : mid - lo + 1 }, (_, i) => (left ? mid : lo) + i)
    if (left) hi = mid - 1
    else lo = mid + 1
    steps.push({
      caption: left ? `${target} is smaller: discard indices ${mid} and above in the active range.` : `${target} is larger: discard indices up to ${mid} in the active range.`,
      explain: { heading: 'Eliminate impossible candidates', what: `The active range is now [${lo}, ${hi}].`, why: 'All removed values are on the wrong side of the comparison.', key: 'The target, if present, stays inside the active range.' },
      patches: [
        ...removed.map((index) => ({ id: `a${index}`, set: { tone: 'muted', fill: 'none', opacity: 0.35 } })),
        ...(lo <= hi ? [
          { id: 'loText', set: { x: x + lo * (cell + gap) + cell / 2 } },
          { id: 'loArrow', set: { to: `a${lo}` } },
          { id: 'hiText', set: { x: x + hi * (cell + gap) + cell / 2 } },
          { id: 'hiArrow', set: { to: `a${hi}` } },
        ] : []),
      ],
    })
  }
  if (lo > hi) steps.push({ caption: `${target} is not present: the range is empty.`, explain: { heading: 'Target absent', what: 'lo is greater than hi; no candidates remain.', key: 'An empty range terminates an unsuccessful search.' }, patches: [{ id: 'loText', set: { hidden: true } }, { id: 'hiText', set: { hidden: true } }, { id: 'midText', set: { hidden: true } }] })
  spec.steps = steps
  const errors = validateVizSpec(spec)
  if (errors.length) throw new Error(errors.join('\n'))
  return spec
}

/** Search by chapter title, topic, category or concept tag. */
export function findAnimations(query = '', category?: string) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  return TEMPLATES.filter((template) => {
    const text = `${template.id} ${template.title} ${template.category} ${template.blurb} ${template.tags.join(' ')}`.toLowerCase()
    return (!category || template.category === category) && words.every((word) => text.includes(word))
  })
}

/** Return an independent editable document, never shared catalog state. */
export function getAnimation(id: string): VizSpec {
  const template = TEMPLATES.find((entry) => entry.id === id)
  if (!template) throw new Error(`Unknown animation "${id}". Use findAnimations() to discover available topics.`)
  return templateSpec(template)
}

export function animationFromScript(script: string): VizSpec {
  const result = compileScript(script)
  if (!result.spec) throw new Error(result.errors.map((issue) => `Line ${issue.line}: ${issue.message}`).join('\n'))
  return result.spec
}

/** Compile an authored chapter without guessing instructional content. */
export function chapterAnimations(chapter: { title: string; scenes: ({ template: string } | { script: string } | { spec: VizSpec })[] }) {
  return {
    title: chapter.title,
    scenes: chapter.scenes.map((scene) => {
      if ('template' in scene) return getAnimation(scene.template)
      if ('script' in scene) return animationFromScript(scene.script)
      const errors = validateVizSpec(scene.spec)
      if (errors.length) throw new Error(errors.join('\n'))
      return structuredClone(scene.spec)
    }),
  }
}
