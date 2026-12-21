/* Jobs: the calls every Jobs page makes (server: src/routes/jobs.js). */
import { api, apiUrl } from '@/lib/api'
import type { CompanyDetail, CompanyRow, FeedResponse, JobDetail, JobFilters, JobStats, TrackerItem, TrackState } from './jobsData'
import { apiQuery } from './jobsData'

export const jobsApi = {
  feed: (f: JobFilters, offset = 0, limit = 30, facets = true) =>
    api.get<FeedResponse>('/api/jobs/openings', { query: { ...apiQuery(f, offset, limit), facets: facets ? undefined : 0 } }),
  opening: (id: number) => api.get<JobDetail>(`/api/jobs/openings/${id}`),
  stats: () => api.get<JobStats>('/api/jobs/stats'),
  companies: (q = '', where = 'india') => api.get<{ items: CompanyRow[]; total: number }>('/api/jobs/companies', { query: { q, where } }),
  company: (id: string) => api.get<CompanyDetail>(`/api/jobs/companies/${encodeURIComponent(id)}`),
  tracker: () => api.get<{ items: TrackerItem[] }>('/api/jobs/me/tracker'),
  track: (id: number, state: TrackState, note?: string | null) =>
    api.put<{ item: { id: number; state: TrackState; note: string | null; appliedAt: string | null; updatedAt: string } }>(`/api/jobs/me/tracker/${id}`, { state, note }),
  untrack: (id: number) => api.delete<{ ok: true }>(`/api/jobs/me/tracker/${id}`),
  report: (id: number, reason: string, note?: string) => api.post<{ ok: true }>(`/api/jobs/openings/${id}/report`, { reason, note }),
}

/** The logo address our server serves (its own copy; 404 when it has none). */
export const logoUrl = (companyId: string) => apiUrl(`/api/jobs/logo/${encodeURIComponent(companyId)}`)
