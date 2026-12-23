/*
  One tracked opening (docs/jobs/README.md §10): your notes, the next step
  with its day (you are reminded that morning), and how it has gone so far.
*/
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { Input } from '@/components/sc/input'
import { ErrorRow } from '@/components/page/ErrorRow'
import { fmtDate } from './parts'
import { TRACK_LABEL, jobHref, type TrackerItem } from './jobsData'

const STEPS = ['Online test', 'Interview', 'Follow up', 'Send documents']

export default function TrackDetails({ item, onClose, onSave }: { item: TrackerItem; onClose: () => void; onSave: (x: { note: string; next: { at: string | null; what: string | null } }) => Promise<void> }) {
  const [note, setNote] = useState(item.note ?? '')
  const [what, setWhat] = useState(item.next?.what ?? '')
  const [at, setAt] = useState(item.next?.at ?? '')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const save = async () => {
    setBusy(true)
    setErr(null)
    try {
      await onSave({ note: note.trim(), next: { at: at || null, what: what.trim() || null } })
      onClose()
    } catch (e) {
      setErr(`Couldn't save. ${(e as Error).message}`)
      setBusy(false)
    }
  }
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent data-area="career">
        <DialogHeader>
          <DialogTitle>{item.title}</DialogTitle>
          <DialogDescription>
            {item.company.name} · {TRACK_LABEL[item.state]} ·{' '}
            <Link className="jb-open-full" to={jobHref(item.id, item.title)}>
              Open the posting
            </Link>
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="jd-form">
            <label className="jd-label" htmlFor="td-what">
              Next step
            </label>
            <div className="td-next">
              <Input id="td-what" value={what} maxLength={120} onChange={(e) => setWhat(e.target.value)} placeholder="Online test, interview…" autoComplete="off" />
              <Input type="date" value={at} onChange={(e) => setAt(e.target.value)} aria-label="Day of the next step" />
            </div>
            <div className="jd-chips">
              {STEPS.map((s) => (
                <button key={s} type="button" className="jd-chip" aria-pressed={what === s} onClick={() => setWhat(what === s ? '' : s)}>
                  {s}
                </button>
              ))}
            </div>
            {at && <p className="jb-note">You’ll be reminded in your Inbox that day.</p>}
            <label className="jd-label" htmlFor="td-note">
              Notes
            </label>
            <textarea id="td-note" className="jb-textarea" rows={5} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Who you spoke to, what they asked, the resume you sent. Only you see this." />
            {item.history.length > 0 && (
              <>
                <p className="jd-label">So far</p>
                <ol className="td-line">
                  {item.history.map((h, i) => (
                    <li key={`${h.at}-${i}`}>
                      <b>{TRACK_LABEL[h.state]}</b>
                      <span>{fmtDate(h.at, true)}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
            {err && <ErrorRow message={err} compact />}
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => void save()} disabled={busy}>
            {busy ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
