/*
  What every course page around the lessons needs (phase P30): the progress
  store the player uses (the server for a signed-in member, unless they keep
  their learning on this device; the device otherwise, RISKS.md R15), this
  learner's progress, and the path's stations.
*/
import { useEffect, useMemo, useState } from 'react'
import type { ProgressAnswer } from '@/engineering/contracts'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { translator } from '@/engineering/i18n'
import { course } from '../player/courseContent'
import { browserStorage, deviceStore, keepsOnDevice, serverStore } from '../player/store'
import { PLAN, stationsOf, whatNext } from './curriculum'

export const LANG = 'en'

export function useCourse() {
  const { user } = useAuth()
  const { isStaff } = useSite()
  const signedIn = !!user
  const store = useMemo(() => (signedIn && !keepsOnDevice() ? serverStore() : deviceStore(browserStorage())), [signedIn])
  const [progress, setProgress] = useState<ProgressAnswer | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    store.progress().then(
      (p) => live && setProgress(p),
      () => live && (setFailed(true), setProgress({ lessons: {}, placement: {} })),
    )
    return () => {
      live = false
    }
  }, [store])
  const t = useMemo(() => translator(LANG), [])
  const stations = useMemo(() => stationsOf(PLAN, course.lessons(), progress, { staff: isStaff }), [progress, isStaff])
  const next = useMemo(() => whatNext(stations), [stations])
  return { t, store, progress, loading: progress === null, failed, stations, next, setProgress, staff: isStaff }
}
