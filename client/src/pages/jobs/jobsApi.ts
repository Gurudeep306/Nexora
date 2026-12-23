/* Jobs: the calls every Jobs page makes (server: src/routes/jobs.js). */
import { api, apiUrl } from '@/lib/api'
import type { CompanyDetail, CompanyRow, FeedResponse, JobDetail, JobFilters, JobStats, SavedSearch, SkillList, SkillRef, Suggestions, TrackerItem, TrackState } from './jobsData'
import { apiQuery } from './jobsData'

export const jobsApi = {
  /** `have`: the member's skill ids, sent only for the Best match order. */
  feed: (f: JobFilters, offset = 0, limit = 30, facets = true, have: string[] = []) =>
    api.get<FeedResponse>('/api/jobs/openings', { query: { ...apiQuery(f, offset, limit), facets: facets ? undefined : 0, have: f.sort === 'match' ? have.join(',') || undefined : undefined } }),
  opening: (id: number) => api.get<JobDetail>(`/api/jobs/openings/${id}`),
  suggest: (q: string, signal?: AbortSignal) => api.get<Suggestions>('/api/jobs/suggest', { query: { q }, signal }),
  stats: () => api.get<JobStats>('/api/jobs/stats'),
  companies: (q = '', where = 'india') => api.get<{ items: CompanyRow[]; total: number }>('/api/jobs/companies', { query: { q, where } }),
  company: (id: string) => api.get<CompanyDetail>(`/api/jobs/companies/${encodeURIComponent(id)}`),
  tracker: () => api.get<{ items: TrackerItem[] }>('/api/jobs/me/tracker'),
  track: (id: number, state: TrackState, extra: { note?: string; next?: { at: string | null; what: string | null } | null } = {}) =>
    api.put<{ item: { id: number; state: TrackState; note: string | null; appliedAt: string | null; updatedAt: string } }>(`/api/jobs/me/tracker/${id}`, { state, ...extra }),
  untrack: (id: number) => api.delete<{ ok: true }>(`/api/jobs/me/tracker/${id}`),
  me: () => api.get<{ searches: SavedSearch[]; skills: SkillRef[]; weekly: boolean }>('/api/jobs/me'),
  skillList: () => api.get<SkillList>('/api/jobs/me/skill-list'),
  setSkills: (skills: string[], weekly?: boolean) => api.put<{ skills: SkillRef[]; weekly: boolean }>('/api/jobs/me/skills', { skills, weekly }),
  saveSearch: (name: string, query: string, alert: boolean) => api.post<{ search: SavedSearch }>('/api/jobs/me/searches', { name, query, alert }),
  changeSearch: (id: number, change: { name?: string; alert?: boolean; seen?: boolean }) => api.patch<{ ok: true }>(`/api/jobs/me/searches/${id}`, change),
  removeSearch: (id: number) => api.delete<{ ok: true }>(`/api/jobs/me/searches/${id}`),
  report: (id: number, reason: string, note?: string) => api.post<{ ok: true }>(`/api/jobs/openings/${id}/report`, { reason, note }),
}

/** The logo address our server serves (its own copy; 404 when it has none). */
export const logoUrl = (companyId: string) => apiUrl(`/api/jobs/logo/${encodeURIComponent(companyId)}`)
