/*
  Highlighting on every page that isn't a lesson: questions, problems, posts,
  jobs, notes. Select text and the same toolbar opens as in a lesson. A lesson
  has its own (LessonHighlights in its reader), and this one steps aside there.
  Left out: the console and live rooms, private messages, and a running test.
  A part shown on several pages (a question, a post) names its own address in
  `data-hl-href`, so the Notebook opens it by itself.
*/
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAgentContext } from '@/context/AgentContext'
import { useAuth } from '@/context/AuthContext'
import { LessonHighlights, useLessonOnScreen } from './LessonHighlights'
import { highlightPage } from './anchor'

const OFF = /^\/(admin|live|welcome|messages|engineering-[a-z]+)(\/|$)/

export default function PageHighlights() {
  const { user } = useAuth()
  const { summary } = useAgentContext()
  const { pathname, search } = useLocation()
  const lesson = useLessonOnScreen()
  // The frame's main element stays for the whole visit.
  const [main] = useState(() => ({ current: document.getElementById('main-content') }))
  const messages = pathname === '/social' && new URLSearchParams(search).get('tab') === 'messages'
  const on = !!user && !lesson && !summary.examActive && !OFF.test(pathname) && !messages
  if (!on) return null
  const page = highlightPage(pathname)
  return (
    <LessonHighlights
      key={page}
      page
      target={main}
      subject="page"
      lesson={page}
      enabled
      place={(at) => ({
        courseTitle: '',
        lessonTitle: document.title.replace(/\s*[·|–—-]\s*NexoraGuru\s*$/, '').trim(),
        href: at?.closest('[data-hl-href]')?.getAttribute('data-hl-href') ?? pathname + search,
      })}
    />
  )
}
