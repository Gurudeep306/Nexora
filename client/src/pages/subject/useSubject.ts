/*
  A subject's data for the Nexora Ink subject and skill pages: the same
  sources as the old page (pages/SubjectPage.tsx), without the tree drawing.
  The skills paint at once from the device (treeNow + quickNexus) and the
  full answer follows; insights and the exam date come after.
*/
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useNotesSubjects } from '@/gate/notes/api'
import { loadProgress, loadTree, progressNow, quickNexus, treeNow } from '@/components/nexus/subjectTree'
import { cachedStructure, fetchNexusPath, loadWeb, nexusPathKey } from '@/components/nexus/data'
import type { NodeInsight } from '@/components/nexus/NodeExtras'
import type { NexusWebStructure } from '@/components/nexus/types'

export type Insights = {
  ok: boolean
  nodes: Record<string, NodeInsight>
  zones: Record<string, number>
  remainingMin: number
  notes: Record<string, { note: string; bookmarked: boolean }>
  history: { day: string; p: number }[]
}

/** The subject and skill from the address (/courses/dsa/… has no :subject param: it is DSA). */
export function useSubjectRoute() {
  const { subject, node } = useParams()
  const { pathname } = useLocation()
  return { subject: subject ?? (pathname.startsWith('/courses/dsa') ? 'dsa' : ''), node: node ?? null }
}

export function useSubject(subject: string) {
  const { user } = useAuth()
  const username = user?.username ?? ''

  const [structure, setStructure] = useState<NexusWebStructure | null>(() => cachedStructure())
  const [structureFailed, setStructureFailed] = useState(false)
  useEffect(() => {
    let live = true
    loadWeb(false)
      .then(({ structure: s }) => live && setStructure(s))
      .catch(() => live && setStructureFailed(true))
    return () => {
      live = false
    }
  }, [])
  const cluster = structure?.clusters.find((c) => c.id === subject) ?? null

  // The skills: from the device first, then the full response.
  const [treeTick, setTreeTick] = useState(0)
  const tree = useMemo(() => (subject ? treeNow(subject) : null), [subject, treeTick]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!subject) return
    let live = true
    loadTree(subject).then((t) => live && t && setTreeTick((x) => x + 1))
    return () => {
      live = false
    }
  }, [subject])
  const progApi = useApi(() => loadProgress(subject), [subject], { cacheKey: `nexus:progress:${subject}`, skip: !subject })
  const prog = progApi.data ?? (subject ? progressNow(subject, username) : null)
  const quick = useMemo(() => (tree && tree.subject.id === subject ? quickNexus(tree, prog) : null), [tree, prog, subject])
  const path = useApi(() => fetchNexusPath(subject), [subject], { cacheKey: nexusPathKey(subject), skip: !subject })
  const full = useMemo(() => {
    const raw = path.data
    if (!raw || raw.subject?.id !== subject) return null
    // Only this subject's own skills; prerequisites in other subjects are dropped here.
    const own = raw.nodes.filter((n) => !n.subject || n.subject === subject)
    const ids = new Set(own.map((n) => n.id))
    return { ...raw, nodes: own.map((n) => ({ ...n, requires: n.requires.filter((r) => ids.has(r)) })) }
  }, [path.data, subject])
  const nexus = full ?? quick

  const isDsa = (nexus?.subject?.engine ?? (subject === 'dsa' ? 'dsa' : null)) === 'dsa'
  const notesSubjects = useNotesSubjects()
  const notesId = cluster?.gate?.notes && notesSubjects.data?.some((x) => x.id === cluster.gate!.notes) ? cluster.gate.notes : null

  const insights = useApi<Insights>(() => api.get(`/api/nexus/insights/${subject}`), [subject], { cacheKey: `nexus:insights:${subject}`, skip: !subject || !user })
  const planApi = useApi<{ ok: boolean; plan: { examDate?: string | null } | null }>(() => api.get('/api/gate/me/plan'), [], { cacheKey: 'gate:me:plan', skip: !user })

  return {
    structure,
    /** The subject isn't in the map (the structure answered and doesn't list it). */
    unknown: !!structure && !cluster && !path.loading && !nexus,
    structureFailed,
    cluster,
    nexus,
    isDsa,
    notesId,
    notesKnown: !cluster?.gate?.notes || !!notesSubjects.data || !!notesSubjects.error,
    insights: insights.data ?? null,
    examDate: planApi.data?.plan?.examDate ?? null,
    error: path.error,
    refetch: () => {
      path.refetch()
      progApi.refetch()
      insights.refetch()
    },
    signedIn: !!user,
  }
}

export type SubjectData = ReturnType<typeof useSubject>
