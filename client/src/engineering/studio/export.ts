/*
  Out of the Studio (P43 step 7): the design document, in our own outline
  (the method's eight answers, the diagram as a list of parts and what each
  calls, each decision with its reason and the alternatives rejected, the
  run's results labelled Model, the review's open points), and the hand-off
  that becomes the starting spec of the learner's product in Module 14.
  Every word comes from the messages (eng.studio.*), so the document is
  written in the learner's language.
*/
import type { Translator } from '../i18n/t.ts'
import { METHOD_STEPS, type Catalog, type StudioDesign, value } from './design.ts'
import type { StudioRun } from './run.ts'
import { ruleOf, type Finding } from './review.ts'

const ms = (us: number) => Math.round(us / 100) / 10

/** The design document as Markdown. */
export function designDocument(t: Translator, cat: Catalog, d: StudioDesign, run: StudioRun | null, findings: Finding[]): string {
  const name = (id: string) => d.blocks.find((b) => b.id === id)?.name ?? id
  const out: string[] = [`# ${d.title}`, '', t('eng.studio.doc.made'), '']
  METHOD_STEPS.forEach((s, i) => {
    out.push(`## ${i + 1}. ${t(`eng.studio.step.${s}.title`)}`, '', d.method[s]?.trim() || `_${t('eng.studio.doc.unanswered')}_`, '')
  })
  out.push(`## ${t('eng.studio.doc.diagram')}`, '')
  for (const b of d.blocks) {
    const calls = d.links.filter((l) => l.from === b.id).map((l) => name(l.to))
    const kind = t(`eng.studio.block.${b.type}`)
    out.push(calls.length ? `- ${t('eng.studio.doc.part-calls', { name: b.name, kind, calls: calls.join(', ') })}` : `- ${t('eng.studio.doc.part', { name: b.name, kind })}`)
  }
  out.push('', `## ${t('eng.studio.doc.decisions')}`, '')
  if (!d.decisions.length) out.push(`_${t('eng.studio.doc.no-decisions')}_`, '')
  for (const x of d.decisions) {
    out.push(`### ${x.choice}`, '', t('eng.studio.doc.because', { reason: x.reason }), '')
    if (x.rejected.length) out.push(t('eng.studio.doc.rejected', { list: x.rejected.join('; ') }), '')
  }
  out.push(`## ${t('eng.studio.doc.run')}`, '')
  if (!run) out.push(`_${t('eng.studio.doc.not-run')}_`, '')
  else if (!run.littleOk) out.push(t('eng.studio.run.bug'), '')
  else {
    const r = run.report
    out.push(
      t('eng.studio.doc.model'),
      '',
      `- ${t('eng.studio.run.traffic', { pattern: t(`eng.studio.pattern.${d.traffic.pattern}`), seconds: d.traffic.seconds })}`,
      `- ${t('eng.studio.run.served', { ok: r.ok, requests: r.requests })}`,
      `- ${t('eng.studio.run.latency', { p50: ms(r.latencyUs.p50), p95: ms(r.latencyUs.p95), p99: ms(r.latencyUs.p99) })}`,
      `- ${t('eng.studio.run.errors', { errors: r.errors, timeouts: r.timeouts })}`,
      `- ${r.firstFailure ? t('eng.studio.run.first', { block: name(r.firstFailure.part), seconds: Math.round(r.firstFailure.at / 1e5) / 10 }) : t('eng.studio.run.nothing-broke')}`,
      `- ${t('eng.studio.run.cost', { usd: run.cost.monthlyUsd, instances: run.cost.instances, date: run.cost.checked })}`,
      '',
    )
    for (const f of d.failures) out.push(`- ${t(`eng.studio.failure.${f.kind}.done`, { block: name(f.block), other: 'other' in f ? name(f.other) : '', seconds: f.atS })}`)
    if (d.failures.length) out.push('')
  }
  out.push(`## ${t('eng.studio.doc.review')}`, '')
  if (!findings.length) out.push(t('eng.studio.review.clean'), '')
  for (const f of findings) out.push(`- **${t(`eng.studio.rule.${f.rule}.title`, f.values)}** ${t(`eng.studio.rule.${f.rule}.fix`, f.values)} (${t('eng.studio.review.lesson', { lesson: ruleOf(f.rule).lesson })})`)
  out.push('', `## ${t('eng.studio.doc.sources')}`, '')
  const used = new Set<string>()
  for (const b of d.blocks) for (const s of Object.values(cat.blocks[b.type].settings)) used.add(s.source)
  for (const f of findings) used.add(ruleOf(f.rule).source)
  if (run) for (const s of run.cost.sources) used.add(s)
  for (const id of [...used].sort()) out.push(`- [${cat.sources[id].title}](${cat.sources[id].url})`)
  out.push('')
  return out.join('\n')
}

/** The starting spec of the learner's product in Module 14 (P32): what to build, from the design. */
export interface Handoff {
  format: 1
  from: 'design-studio'
  title: string
  answers: StudioDesign['method']
  parts: { name: string; type: string; calls: string[]; settings: Record<string, string | number | boolean> }[]
  decisions: StudioDesign['decisions']
  open: string[]
}

export function handoff(cat: Catalog, d: StudioDesign, findings: Finding[]): Handoff {
  const name = (id: string) => d.blocks.find((b) => b.id === id)?.name ?? id
  return {
    format: 1,
    from: 'design-studio',
    title: d.title,
    answers: { ...d.method },
    parts: d.blocks.map((b) => ({
      name: b.name,
      type: b.type,
      calls: d.links.filter((l) => l.from === b.id).map((l) => name(l.to)),
      settings: Object.fromEntries(Object.keys(cat.blocks[b.type].settings).map((k) => [k, value(cat, b, k)])),
    })),
    decisions: d.decisions.map((x) => ({ ...x, rejected: [...x.rejected] })),
    open: findings.map((f) => f.rule),
  }
}
