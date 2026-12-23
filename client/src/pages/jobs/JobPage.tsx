/*
  /jobs/<id>-<slug> — one opening (docs/jobs/README.md §13.3). The full
  description in standard sections beside a sticky "On this page", the facts,
  the trust line with every source, what changed, and more openings from the
  company and like it. On a phone: one column with Apply fixed at the bottom.
  The page publishes JobPosting structured data with the official apply link.
*/
import { PageWait } from '@/components/page/Loading'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Illustrated } from '@/components/page/Illustrated'
import { BoxSkeleton, TextSkeleton } from '@/components/page/Skeletons'
import { ShareSheet } from '@/components/share/ShareSheet'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { Button } from '@/components/sc/button'
import { getShell } from '@/components/shell/shellStore'
import { isTyping } from '@/components/shell/keys/keymap'
import { useCrumbs } from '@/components/shell/crumbsStore'
import { useViewport } from '@/components/shell/useViewport'
import { useApi } from '@/hooks/useApi'
import { useSite } from '@/context/SiteContext'
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Pencil, Send } from '@/components/icon/lucide'
import { ApplyButton, ApplyPanel, Description, Hero, Highlights, SkillsMatch, TrustLine, Versions } from './JobBody'
import { CompanyLogo, JobRow, placeWords } from './parts'
import { jobsApi } from './jobsApi'
import { useTracker } from './useTracker'
import { useJobsMe } from './useJobsMe'
import { cardOf, getTrail, markSeen, prefetchOpening, startApplying } from './device'
import { AppliedPrompt } from './AppliedPrompt'
import { companyHref, jobHref, known, type JobDetail, type JobSkill } from './jobsData'
import { StaffAssistant } from './StaffAssistant'
import './jobs.css'

// Staff only: loaded when staff open it, so the page stays light for everyone else.
const PostJobDialog = lazy(() => import('@/components/admin/console/ink/TelegramPost').then((m) => ({ default: m.PostJobDialog })))

const REASONS: { id: string; label: string }[] = [
  { id: 'closed', label: 'It has closed' },
  { id: 'wrong-details', label: 'Some details are wrong' },
  { id: 'not-cse', label: "It isn't a computer science role" },
  { id: 'duplicate', label: "It's listed twice" },
  { id: 'fake', label: 'It looks fake or unsafe' },
  { id: 'other', label: 'Something else' },
]

function jsonLd(d: JobDetail): string {
  const o = d.opening
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: o.title,
    description: o.html,
    datePosted: o.postedAt || o.firstSeen,
    hiringOrganization: { '@type': 'Organization', name: d.company?.name, sameAs: d.company?.domain ? `https://${d.company.domain}` : undefined },
    jobLocation: o.places
      .filter((p) => !p.remote)
      .slice(0, 10)
      .map((p) => ({ '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: p.city || p.text, addressRegion: p.state || undefined, addressCountry: p.country || undefined } })),
    directApply: false,
    url: o.applyUrl,
  }
  if (o.closesAt) data.validThrough = o.closesAt
  if (o.workplace === 'remote') data.jobLocationType = 'TELECOMMUTE'
  if (o.type) data.employmentType = { fulltime: 'FULL_TIME', internship: 'INTERN', contract: 'CONTRACTOR', parttime: 'PART_TIME', apprentice: 'OTHER' }[o.type]
  if (o.pay && (o.pay.min || o.pay.max)) data.baseSalary = { '@type': 'MonetaryAmount', currency: o.pay.currency, value: { '@type': 'QuantitativeValue', minValue: o.pay.min ?? undefined, maxValue: o.pay.max ?? undefined, unitText: o.pay.period.toUpperCase() } }
  // "<" can't close the script tag inside a JSON string.
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export default function JobPage() {
  const { slug = '' } = useParams()
  const id = Number(slug.split('-')[0]) || 0
  const d = useApi(() => jobsApi.opening(id), [id], { cacheKey: `jobs:opening:${id}` })
  const tracker = useTracker()
  const me = useJobsMe()
  const site = useSite()
  const navigate = useNavigate()
  const vp = useViewport()
  const wide = vp === 'desktop' || vp === 'wide'
  const [share, setShare] = useState(false)
  const [report, setReport] = useState(false)
  const [tg, setTg] = useState(false)
  const o = d.data?.opening

  useCrumbs(o ? [{ label: 'Openings', to: '/jobs' }, ...(d.data?.company ? [{ label: d.data.company.name, to: companyHref(d.data.company.id) }] : []), { label: o.title }] : null)

  // The address always carries the title's slug.
  useEffect(() => {
    if (o && `/jobs/${slug}` !== jobHref(o.id, o.title)) navigate(jobHref(o.id, o.title), { replace: true })
  }, [o, slug, navigate])
  useEffect(() => {
    if (o) document.title = `${o.title} at ${d.data?.company?.name ?? ''} · Jobs · NexoraGuru`
  }, [o, d.data])
  useEffect(() => {
    if (o && d.data?.company) markSeen({ id: o.id, title: o.title, company: { id: d.data.company.id, name: d.data.company.name } })
  }, [o, d.data])

  // The list you came from: step through it without going back (j and k).
  const trail = getTrail()
  const place = trail ? trail.items.findIndex((x) => x.id === id) : -1
  const prev = place > 0 ? trail!.items[place - 1] : null
  const next = place >= 0 ? trail!.items[place + 1] ?? null : null
  useEffect(() => {
    if (next) prefetchOpening(next.id)
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      if (isTyping(e.target) || !getShell().account.singleKeys || document.querySelector('[role="dialog"]')) return
      const to = e.key === 'j' ? next : e.key === 'k' ? prev : null
      if (!to) return
      e.preventDefault()
      navigate(jobHref(to.id, to.title), { replace: true })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, navigate])

  if (d.error && !d.data) {
    const gone = /not found/i.test(d.error)
    return (
      <div className="jbx jb-page">
        {gone ? (
          <Illustrated as="h1" scene="saved" title="This opening isn't here" text="It may have been removed by the company, or the link is wrong.">
            <Link className="jb-open-full" to="/jobs">
              See open roles
            </Link>
          </Illustrated>
        ) : (
          <ErrorRow message="Couldn't load this opening." onRetry={d.refetch} />
        )}
      </div>
    )
  }
  const steps = place >= 0 && (prev || next) && (
    <nav className="jo-steps" aria-label="Openings in your list">
      <Link className="jo-back" to={trail!.to}>
        Back to the list
      </Link>
      <span>
        {place + 1} of {trail!.total}
      </span>
      {prev ? (
        <Link className="jb-icon-btn" replace to={jobHref(prev.id, prev.title)} aria-label={`Previous: ${prev.title}`} title="Previous (k)">
          <ChevronLeft aria-hidden="true" />
        </Link>
      ) : (
        <span className="jb-icon-btn is-off" aria-hidden="true">
          <ChevronLeft />
        </span>
      )}
      {next ? (
        <Link className="jb-icon-btn" replace to={jobHref(next.id, next.title)} aria-label={`Next: ${next.title}`} title="Next (j)">
          <ChevronRight aria-hidden="true" />
        </Link>
      ) : (
        <span className="jb-icon-btn is-off" aria-hidden="true">
          <ChevronRight />
        </span>
      )}
    </nav>
  )

  if (!d.data || !o) {
    // From a list the heading is known already: only the description loads.
    const card = cardOf(id)
    return (
      <div className="jbx jo" aria-busy="true">
        <PageWait label="Loading the job" />
        {steps}
        {card ? (
          <header className="jo-hero">
            <CompanyLogo id={card.company.id} name={card.company.name} size="lg" />
            <div className="jo-hero-text">
              <span className="jo-co">{card.company.name}</span>
              <h1 className="jo-title">{card.title}</h1>
              <p className="jo-line">
                <span>{placeWords(card)}</span>
              </p>
            </div>
          </header>
        ) : (
          <BoxSkeleton className="h-28" />
        )}
        <BoxSkeleton className="h-20" />
        <TextSkeleton lines={10} />
      </div>
    )
  }

  const canEdit = site.can('jobs.manage')
  const saved = tracker.states[o.id] ?? null
  const signIn = () => navigate(`/auth?next=${encodeURIComponent(jobHref(o.id, o.title))}`)
  const toggleSave = () => {
    if (!tracker.signedIn) return signIn()
    void tracker.set(o.id, saved ? null : 'saved').catch(() => {})
  }
  const markApplied = () => (tracker.signedIn ? void tracker.set(o.id, 'applied').catch(() => {}) : signIn())
  const toggleSkill = (s: JobSkill) => void me.setSkills(me.mine.has(s.name) ? me.skills.filter((x) => x.id !== s.id) : [...me.skills, { id: s.id, name: s.name }]).catch(() => {})
  const onApply = () => startApplying({ id: o.id, title: o.title, company: d.data!.company?.name ?? '' })
  // Under 1024 px the panel follows the description, so Apply stays fixed at the bottom instead.
  const docked = !wide && o.status === 'open'
  const others = d.data.similar.filter((s) => s.company.id === d.data!.company?.id)
  const alike = d.data.similar.filter((s) => s.company.id !== d.data!.company?.id)

  return (
    <div className="jbx jo" data-vp={vp} data-docked={docked || undefined} data-closed={o.status === 'closed' || undefined}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(d.data) }} />
      <StaffAssistant context={{ id: o.id, title: o.title, company: d.data.company?.name ?? '' }} />
      {steps}
      <Hero data={d.data} />
      <Highlights data={d.data} />
      <div className="jo-grid">
        <div className="jo-main">
          <TrustLine data={d.data} />
          {canEdit && (
            <p className="jo-staff">
              <Link className="jo-staff-link" to={`/admin/jobs?tab=edit&id=${o.id}`}>
                <Pencil aria-hidden="true" /> Edit this opening
              </Link>
              {o.status === 'open' && (
                <button type="button" className="jo-staff-link" onClick={() => setTg(true)}>
                  <Send aria-hidden="true" /> Post to Telegram
                </button>
              )}
              <span>Staff only.</span>
            </p>
          )}
          <SkillsMatch skills={o.skills} mine={me.mine} signedIn={me.signedIn} onToggle={toggleSkill} />
          <Description key={o.id} data={d.data} />
          {o.appliedCount != null && <p className="jo-note">{o.appliedCount} Nexora students marked this as applied.</p>}
          <Versions data={d.data} />
          {others.length > 0 && (
            <section className="jo-block" aria-labelledby="jo-more-co">
              <h2 id="jo-more-co" className="jo-h2">
                More at {d.data.company?.name}
              </h2>
              <div className="jb-items">
                {others.map((s) => (
                  <JobRow key={s.id} job={s} track={tracker.states[s.id]} match={known(s.skills, me.mine)} hideCompany />
                ))}
              </div>
              {d.data.company && (
                <Link className="jo-more" to={companyHref(d.data.company.id)}>
                  All {d.data.company.open_count} openings at {d.data.company.name}
                </Link>
              )}
            </section>
          )}
          {alike.length > 0 && (
            <section className="jo-block" aria-labelledby="jo-more-like">
              <h2 id="jo-more-like" className="jo-h2">
                Openings like this
              </h2>
              <div className="jb-items">
                {alike.map((s) => (
                  <JobRow key={s.id} job={s} track={tracker.states[s.id]} match={known(s.skills, me.mine)} />
                ))}
              </div>
            </section>
          )}
        </div>
        <ApplyPanel data={d.data} track={saved} onSave={toggleSave} onShare={() => setShare(true)} onReport={() => setReport(true)} onApply={onApply} onApplied={markApplied} />
      </div>

      {docked && (
        <div className="jo-dock">
          <button type="button" className="jo-act is-icon" data-on={saved || undefined} aria-pressed={!!saved} disabled={!!saved && saved !== 'saved'} onClick={toggleSave} aria-label={saved ? 'Saved' : 'Save'}>
            {saved ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
          </button>
          <ApplyButton url={o.applyUrl} company={d.data.company?.name} block onApply={onApply} />
        </div>
      )}

      <Dialog open={share} onOpenChange={setShare}>
        <DialogContent data-area="career">
          <DialogHeader>
            <DialogTitle>Share this opening</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <ShareSheet url={`${window.location.origin}${jobHref(o.id, o.title)}`} title={o.title} text={`${o.title} at ${d.data.company?.name ?? ''}`} qrTitle="Scan to open" />
          </DialogBody>
        </DialogContent>
      </Dialog>
      <AppliedPrompt />
      <ReportDialog id={o.id} open={report} onOpenChange={setReport} signedIn={tracker.signedIn} />
      {canEdit && tg && (
        <Suspense fallback={null}>
          <PostJobDialog id={o.id} open={tg} onOpenChange={setTg} />
        </Suspense>
      )}
    </div>
  )
}

function ReportDialog({ id, open, onOpenChange, signedIn }: { id: number; open: boolean; onOpenChange: (v: boolean) => void; signedIn: boolean }) {
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'done' | string>('idle')
  const send = async () => {
    setState('busy')
    try {
      await jobsApi.report(id, reason, note.trim() || undefined)
      setState('done')
    } catch (e) {
      setState(`Couldn't send it. ${(e as Error).message}`)
    }
  }
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setState('idle') }}>
      <DialogContent data-area="career">
        <DialogHeader>
          <DialogTitle>Report a problem</DialogTitle>
          <DialogDescription>Staff check every report and fix or remove the opening.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          {!signedIn ? (
            <p className="jb-note">Sign in to report a problem.</p>
          ) : state === 'done' ? (
            <p className="jb-note">Thank you. Staff will check it.</p>
          ) : (
            <div className="jb-report">
              <div role="radiogroup" aria-label="What's wrong" className="jb-report-list">
                {REASONS.map((r) => (
                  <button key={r.id} type="button" role="radio" aria-checked={reason === r.id} className="jf-opt" data-radio onClick={() => setReason(r.id)}>
                    <span className="jf-box" aria-hidden="true" />
                    <span className="jf-label">{r.label}</span>
                  </button>
                ))}
              </div>
              <textarea className="jb-textarea" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything that helps (optional)" aria-label="Details" />
              {state !== 'idle' && state !== 'busy' && <ErrorRow message={state} compact />}
              <Button onClick={send} disabled={!reason || state === 'busy'}>
                {state === 'busy' ? 'Sending…' : 'Send report'}
              </Button>
            </div>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
