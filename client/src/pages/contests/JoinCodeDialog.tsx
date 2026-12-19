/*
  "Join with a code" (docs/redesign/04-practice-gate.md §2.5.1): one labelled
  field, a paste with or without "NX-" and spaces is fine, the server checks
  the code on submit and a wrong code is explained under the field. Below,
  "Scan a QR code" uses the camera where the browser can read QR codes
  (BarcodeDetector), and is hidden where it cannot. On a phone the dialog is a
  bottom sheet (the kit's Dialog does that).
*/
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { TextField } from '@/components/sc/text-field'
import { ApiError, api } from '@/lib/api'
import { contestUrl } from '@/components/contests/hosted/api'
import { codeFromScan, normalizeCode } from './contestsLogic'

interface Detector {
  detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]>
}
type DetectorCtor = new (o: { formats: string[] }) => Detector
const detectorCtor = (): DetectorCtor | null => (typeof window !== 'undefined' && 'BarcodeDetector' in window ? (window as unknown as { BarcodeDetector: DetectorCtor }).BarcodeDetector : null)

function Scanner({ onCode, onStop }: { onCode: (code: string) => void; onStop: (why?: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  // The camera starts once; the latest callbacks are read through refs.
  const done = useRef({ onCode, onStop })
  useEffect(() => {
    done.current = { onCode, onStop }
  }, [onCode, onStop])
  useEffect(() => {
    const Ctor = detectorCtor()
    if (!Ctor) return
    let stream: MediaStream | null = null
    let stopped = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const detector = new Ctor({ formats: ['qr_code'] })
    const look = async () => {
      if (stopped || !video.current) return
      try {
        const found = await detector.detect(video.current)
        const code = found.map((f) => codeFromScan(f.rawValue)).find(Boolean)
        if (code) return done.current.onCode(code)
      } catch {
        /* the frame was not ready; try the next one */
      }
      timer = setTimeout(look, 250)
    }
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' } })
      .then((s) => {
        stream = s
        if (stopped || !video.current) return s.getTracks().forEach((t) => t.stop())
        video.current.srcObject = s
        void video.current.play().catch(() => {})
        void look()
      })
      .catch(() => done.current.onStop("The camera isn't available. Type the code instead."))
    return () => {
      stopped = true
      if (timer) clearTimeout(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])
  return (
    <div className="ico-scan">
      <video ref={video} className="ico-video" muted playsInline aria-label="Camera view: hold the contest's QR code in the frame" />
      <Button variant="ghost" size="sm" onClick={() => onStop()}>
        Stop scanning
      </Button>
    </div>
  )
}

export function JoinCodeDialog({ open, onOpenChange, signedIn }: { open: boolean; onOpenChange: (open: boolean) => void; signedIn: boolean }) {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [scanning, setScanning] = useState(false)
  const canScan = !!detectorCtor() && typeof navigator !== 'undefined' && !!navigator.mediaDevices

  const reset = (next: boolean) => {
    if (!next) {
      setCode('')
      setError(null)
      setScanning(false)
    }
    onOpenChange(next)
  }

  const go = async (raw: string) => {
    const clean = normalizeCode(raw)
    if (!clean) {
      setError('Codes look like NX-7K2QPA: six letters and digits after NX-.')
      return
    }
    if (!signedIn) {
      navigate(`/auth?next=${encodeURIComponent(contestUrl(clean))}`)
      return
    }
    setBusy(true)
    setError(null)
    try {
      await api.get(`/api/hosted/code/${clean}`)
      reset(false)
      navigate(contestUrl(clean))
    } catch (e) {
      setError(e instanceof ApiError && e.status === 404 ? 'No contest with this code. Check the letters with the host.' : e instanceof Error ? e.message : "Couldn't check the code")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={reset} guard={false}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Join with a code</DialogTitle>
          <DialogDescription>The host shares a code like NX-7K2QPA.</DialogDescription>
        </DialogHeader>
        <form
          id="ico-join"
          className="ico-join"
          onSubmit={(e) => {
            e.preventDefault()
            void go(code)
          }}
        >
          <TextField
            label="Contest code"
            value={code}
            onValueChange={(v) => {
              setCode(v.toUpperCase())
              setError(null)
            }}
            error={error}
            autoComplete="off"
            trimPaste
            placeholder="NX-…"
          />
          {canScan &&
            (scanning ? (
              <Scanner
                onCode={(c) => {
                  setScanning(false)
                  setCode(c)
                  void go(c)
                }}
                onStop={(why) => {
                  setScanning(false)
                  if (why) setError(why)
                }}
              />
            ) : (
              <Button type="button" variant="ghost" size="sm" className="ico-scan-btn" onClick={() => setScanning(true)}>
                Scan a QR code
              </Button>
            ))}
        </form>
        <DialogFooter>
          <Button variant="secondary" onClick={() => reset(false)}>
            Cancel
          </Button>
          <Button type="submit" form="ico-join" disabled={busy || !code.trim()}>
            {busy ? 'Checking…' : 'Open contest'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
