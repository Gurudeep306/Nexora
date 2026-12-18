/*
  The "Stuck?" strip's calls (server: POST /api/voice/guru in hint mode and
  GET /api/voice/guru/ladder; rules in ./strip.ts).
*/
import { api } from '@/lib/api'
import type { HintKind, HintReply, HintTarget, Rung } from './strip'

export const hintsApi = {
  /** The next rung (no text), or a typed doubt answered on the ladder. `page` adds where the student is (e.g. a test console). */
  next: (target: HintTarget, opts: { text?: string; lang?: 'en-IN' | 'hi-IN'; page?: { path?: string; examActive?: boolean } } = {}) =>
    api.post<HintReply>('/api/voice/guru', { mode: 'hint', target, text: opts.text ?? '', lang: opts.lang, page: opts.page }),
  /** Today's rungs on one item, lowest first, so the strip comes back after a reload. */
  ladder: (target: HintTarget) =>
    api.get<{ ok: true; kind: HintKind; id: string; day: string; max: number; rungs: Rung[] }>('/api/voice/guru/ladder', { query: { kind: target.kind, id: target.id } }).then((r) => r.rungs),
}
