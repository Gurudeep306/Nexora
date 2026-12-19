import { useEffect, useState } from 'react'
import { api, ApiError } from '@/lib/api'
import { stripMarkdown } from './text'
import type { Kind } from './api'

/*
  The search behind the contest builder's pickers (a catalog problem, a GATE
  past-paper question, one of your Workshop problems), shared by today's
  Pickers.tsx and the Ink builder.
*/

export type Found = { key: string; kind: Kind; ref: string; title: string; sub: string; topics?: string[] }

export function useSearch(kind: 'problem' | 'gate' | 'workshop', q: string, me?: string, topics: string[] = []) {
  const topicKey = topics.join(',')
  const [items, setItems] = useState<Found[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    const t = setTimeout(async () => {
      try {
        let out: Found[] = []
        if (kind === 'problem') {
          // Search by name, or by topic: a topic's name, `topic:dp`, or the Topic filter.
          const r = await api.get<{ problems: { id: number; title: string; platform: string; problem_id: string; rating: number | null; topics?: string[] }[] }>('/api/problems', {
            query: { search: q, topic: topicKey || undefined, limit: 30, sort: q ? undefined : 'rating' },
          })
          out = r.problems.map((p) => ({ key: `p${p.id}`, kind: 'problem', ref: String(p.id), title: p.title, sub: `${p.platform} ${p.problem_id}${p.rating ? ` · rating ${p.rating}` : ''}`, topics: p.topics }))
        } else if (kind === 'gate') {
          const r = await api.get<{ questions: { id: string; text: string; exam: string; year: number; set: number | null; number: string; type: string; marks: number | null }[] }>('/api/gate/questions', {
            query: { q, type: 'MCQ,MSQ,NAT', answered: 'yes', limit: 30 },
          })
          out = r.questions.map((x) => ({ key: x.id, kind: 'gate', ref: x.id, title: stripMarkdown(x.text).slice(0, 140) || 'Question', sub: `GATE ${x.exam} ${x.year}${x.set ? ` set ${x.set}` : ''} · Q${x.number} · ${x.type} · ${x.marks ?? 1} mark${(x.marks ?? 1) === 1 ? '' : 's'}` }))
        } else {
          const r = await api.get<{ problems: { id: number; title: string; creator?: string; difficulty?: number; contest_only?: number }[] }>('/api/custom-problems')
          const needle = q.trim().toLowerCase()
          out = r.problems
            .filter((p) => p.creator === me && (!needle || p.title.toLowerCase().includes(needle)))
            .map((p) => ({ key: `w${p.id}`, kind: 'workshop', ref: String(p.id), title: p.title, sub: p.contest_only ? 'Written for contests' : `Workshop · difficulty ${p.difficulty ?? '—'}` }))
        }
        if (live) {
          setItems(out)
          setError(null)
        }
      } catch (e) {
        if (live) setError(e instanceof ApiError ? e.message : 'Could not search')
      }
    }, 250)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [kind, q, me, topicKey])
  return { items, error }
}
