import { useMemo, useRef, useState } from 'react'
import { Check, Copy, Download, ImageDown, Share2 } from 'lucide-react'
import { Button, Modal } from '@/components/ui'
import { copyText } from '@/components/social/feed/lib'
import type { PublicProfile, Showcase } from '@/components/social/feed/types'
import { ShareCard } from './ShareCard'
import { paperColours } from './paper'
import { downloadSvgAsPng, qrTagSvg } from './qrTag'

/** Unified Share Profile dialog: live downloadable developer card, copy link, and scannable QR code. */
export default function ShareProfileDialog({ open, onClose, profile, stats, days }: { open: boolean; onClose: () => void; profile: PublicProfile; stats?: Showcase['stats']; days?: Showcase['heatmap'] }) {
  const card = useRef<SVGSVGElement>(null)
  const [paper] = useState(paperColours)
  const [today] = useState(() => new Date())
  const url = `${window.location.origin}/u/${encodeURIComponent(profile.username)}`
  const [copied, setCopied] = useState(false)
  const tag = useMemo(() => qrTagSvg(url, profile.username), [url, profile.username])
  const name = profile.display_name || profile.username

  const downloadCard = () => {
    const svg = card.current
    if (!svg) return
    downloadSvgAsPng(new XMLSerializer().serializeToString(svg), 600, 315, `nexoraguru-${profile.username}.png`, 2)
  }
  const downloadQrSvg = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([tag.svg], { type: 'image/svg+xml' }))
    a.download = `nexoraguru-${profile.username}-qr.svg`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const copy = async () => {
    if (await copyText(url)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }
  }
  const nativeShare = async () => {
    try {
      await navigator.share({ title: `${name} on NexoraGuru`, url })
    } catch {
      /* dismissed */
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Share profile" description="Anyone with the link or QR code can view this profile." size="lg">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="min-w-0 space-y-4">
          <div className="overflow-hidden rounded-xl ui-solid bg-bg-surface">
            <ShareCard ref={card} profile={profile} stats={stats} days={days} paper={paper} today={today} />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="subtle" onClick={downloadCard}>
              <ImageDown /> Download PNG card
            </Button>
            {typeof navigator.share === 'function' && (
              <Button size="sm" variant="subtle" onClick={() => void nativeShare()}>
                <Share2 /> Share…
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <input readOnly value={url} aria-label="Profile link" onFocus={(e) => e.currentTarget.select()} className="input-base h-9 min-w-0 flex-1 font-mono text-xs" />
            <Button onClick={() => void copy()} className="shrink-0">
              {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy link'}
            </Button>
          </div>
        </div>

        <figure className="m-0 flex flex-col items-center gap-3">
          <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(tag.svg)}`} width={tag.w} height={tag.h} alt={`QR code that opens ${url}`} className="h-auto w-full max-w-[15rem] rounded-xl ui-solid bg-bg-surface" />
          <figcaption className="text-center text-xs text-text-muted">Scan to open profile directly.</figcaption>
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" variant="subtle" onClick={() => downloadSvgAsPng(tag.svg, tag.w, tag.h, `nexoraguru-${profile.username}-qr.png`)}>
              <Download /> PNG
            </Button>
            <Button size="sm" variant="subtle" onClick={downloadQrSvg}>
              <Download /> SVG
            </Button>
          </div>
        </figure>
      </div>
    </Modal>
  )
}
