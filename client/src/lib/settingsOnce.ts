/*
  One request for the member's saved settings, shared by everything that
  reads them at start (the shell, the Dock, the look, voice): the frame used
  to ask /api/settings four times on every page load (2026-12-21 lag audit).
  A result is kept for a few seconds, so a page that mounts these together
  gets one answer; a write elsewhere is seen on the next page load.
*/
import { api } from '@/lib/api'

type SettingsAnswer = { settings?: Record<string, string> }
let shared: { at: number; promise: Promise<SettingsAnswer> } | null = null

export function getSettingsOnce(): Promise<SettingsAnswer> {
  if (shared && Date.now() - shared.at < 5000) return shared.promise
  const promise = api.get<SettingsAnswer>('/api/settings')
  shared = { at: Date.now(), promise }
  promise.catch(() => {
    shared = null
  })
  return promise
}
