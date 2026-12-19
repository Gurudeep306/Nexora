/* One submission from GET /api/submissions/:id (src/routes/submissions.js). */
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import type { SubmissionItem } from './submissionsLogic'

export interface SubmissionFull extends SubmissionItem {
  author: string
  mine: boolean
  code: string | null
  codeHidden: boolean
  tests: { n: number; passed: boolean; timeMs: number; hidden: boolean; input: string; expected: string; actual: string; stderr: string }[]
  attempts?: { id: number; verdict: string; language: string; timeMs: number; at: string }[]
  previousId?: number | null
  note?: string
  fastestOf?: number | null
}

export function useSubmission(id: number | null) {
  return useApi(() => (id ? api.get<{ ok: boolean; submission: SubmissionFull }>(`/api/submissions/${id}`).then((r) => r.submission) : Promise.resolve(null)), [id])
}

