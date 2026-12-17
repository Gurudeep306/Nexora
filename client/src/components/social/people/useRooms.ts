import { api } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import type { Room } from '../types'

/** The open rooms; `skip` while another section is showing. */
export function useRooms(skip = false) {
  return useApi<{ rooms: Room[] }>(() => api.get('/api/rooms'), [skip], { cacheKey: 'rooms', skip })
}
