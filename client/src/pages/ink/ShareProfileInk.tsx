/*
  Share a profile under Nexora Ink (04 §4.4): the card preview, "Download
  card" (in-browser, PNG), then the site's ShareSheet (WhatsApp, Telegram,
  email, the phone's sheet, copy, QR). States: making the card, couldn't
  make it (Try again), private (name and handle only).
*/
import { useRef, useState } from 'react'
import { Button } from '@/components/sc/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { ShareSheet } from '@/components/share/ShareSheet'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { ShareCardInk } from './ShareCardInk'
import { cardColours, type CardData } from './shareCard'

/** Draw an SVG to a PNG file; resolves when the download starts. */
function svgToPng(svg: SVGSVGElement, w: number, h: number, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const g = c.getContext('2d')
      if (!g) return reject(new Error('no canvas'))
      g.drawImage(img, 0, 0, w, h)
      c.toBlob((b) => {
        if (!b) return reject(new Error('no image'))
        const a = document.createElement('a')
        a.href = URL.createObjectURL(b)
        a.download = filename
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 1000)
        resolve()
      }, 'image/png')
    }
    img.onerror = () => reject(new Error('image failed'))
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`
  })
}

export function ShareProfileInk({ open, onClose, username, name, photo }: { open: boolean; onClose: () => void; username: string; name: string; photo?: string | null }) {
  const ref = useRef<SVGSVGElement>(null)
  const [colours] = useState(cardColours)
  const [making, setMaking] = useState<'idle' | 'busy' | 'failed'>('idle')
  const res = useApi(() => api.get<{ ok: true; card: CardData }>(`/api/profile/${encodeURIComponent(username)}/card`), [username, open], { skip: !open, cacheKey: `card:${username}` })
  const card = res.data?.card
  const url = `${window.location.origin}/u/${encodeURIComponent(username)}`

  const download = async () => {
    if (!ref.current || !card) return
    setMaking('busy')
    try {
      await svgToPng(ref.current, card.width, card.height, `nexoraguru-${username}.png`)
      setMaking('idle')
    } catch {
      setMaking('failed')
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()} guard={false}>
      <DialogContent className="pfi-share">
        <DialogHeader>
          <DialogTitle>Share profile</DialogTitle>
          <DialogDescription>Anyone with the link can see {card?.private ? 'your name and handle' : 'this profile'}.</DialogDescription>
        </DialogHeader>
        <DialogBody tabIndex={0} role="region" aria-label="Share options">
          {card ? (
            <figure className="pfi-card">
              <ShareCardInk ref={ref} card={card} colours={colours} photo={photo && photo.startsWith('/') ? photo : null} />
            </figure>
          ) : res.error ? (
            <p className="pfi-quiet">The card couldn't load. You can still share the link below.</p>
          ) : (
            <div className="pfi-card pfi-card-wait" aria-hidden="true" />
          )}
          <div className="pfi-card-actions">
            <Button variant="outline" onClick={() => void download()} disabled={!card || making === 'busy'}>
              {making === 'busy' ? 'Making the card…' : 'Download card'}
            </Button>
            {making === 'failed' && (
              <span className="pfi-quiet" role="alert">
                Couldn't make the card ·{' '}
                <button type="button" className="pfi-link" onClick={() => void download()}>
                  Try again
                </button>
              </span>
            )}
          </div>
          <ShareSheet url={url} text={`${name} on NexoraGuru`} title={`${name} on NexoraGuru`} qrTitle="Scan to open the profile" />
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
