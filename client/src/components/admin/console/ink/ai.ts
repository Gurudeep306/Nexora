/*
  Admin → AI models under Nexora Ink (docs/redesign/06 §F13), free of React
  so it can be tested: a provider's status in words, the model choices
  grouped by provider, and how a slot or feature's pick is written.
*/

export interface AiProvider {
  id: string
  kind: string
  name: string
  baseUrl: string
  last4: string
  hasKey: boolean
  enabled: boolean
  models: string[]
  test: { ok: boolean; at: number; ms: number; error: string | null } | null
}
export type AiPick = { provider: string; model: string } | null | undefined

export interface StatusWords {
  tone: 'ok' | 'off' | 'warn' | 'err'
  label: string
}

/** "Answering · 340 ms", "Key refused", "Rate-limited", "Off", "Not tested". */
export function providerStatus(p: AiProvider): StatusWords {
  if (!p.enabled) return { tone: 'off', label: 'Off' }
  if (!p.test) return { tone: 'off', label: 'Not tested' }
  if (p.test.ok) return { tone: 'ok', label: `Answering · ${Math.round(p.test.ms)} ms` }
  const e = p.test.error || ''
  if (/\b(401|403)\b|unauthori[sz]ed|invalid.{0,20}key|forbidden|refused/i.test(e)) return { tone: 'err', label: 'Key refused' }
  if (/\b429\b|rate.?limit|too many/i.test(e)) return { tone: 'warn', label: 'Rate-limited' }
  if (/timeout|timed out|ETIMEDOUT|ECONNREFUSED|ENOTFOUND|fetch failed/i.test(e)) return { tone: 'err', label: "Couldn't reach it" }
  return { tone: 'err', label: e ? `Not answering: ${e.slice(0, 60)}` : 'Not answering' }
}

export const pickKey = (p: AiPick) => (p ? `${p.provider}::${p.model}` : '')

export function parsePick(v: string): AiPick {
  if (!v) return null
  const i = v.indexOf('::')
  if (i < 1) return null
  return { provider: v.slice(0, i), model: v.slice(i + 2) }
}

/** The models people can choose, grouped by provider (enabled providers with models only). */
export function modelGroups(providers: AiProvider[]): { id: string; name: string; items: { value: string; label: string }[] }[] {
  return providers
    .filter((p) => p.enabled && p.models.length)
    .map((p) => ({ id: p.id, name: p.name, items: p.models.map((m) => ({ value: `${p.id}::${m}`, label: m })) }))
}

/** A pick's words: the model, with its provider when more than one could offer it. */
export function pickLabel(p: AiPick, providers: AiProvider[]): string {
  if (!p) return ''
  const prov = providers.find((x) => x.id === p.provider)
  return prov ? `${p.model} · ${prov.name}` : p.model
}

export const formatTokens = (n: number) => n.toLocaleString('en-US')
