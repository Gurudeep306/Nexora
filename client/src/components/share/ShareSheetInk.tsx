/*
  The share sheet under Nexora Ink (docs/redesign/05 §11): what is shared
  (title and address), the link with Copy, four targets in ink (WhatsApp,
  Telegram, Email, QR; brand glyphs in the text colour, never brand colours),
  and the message that goes with the link, editable. The QR is black on white
  in both modes so every camera reads it, with "Download PNG". Same props as
  ShareSheet, which renders this under Ink. On a phone the trigger opens the
  phone's own sheet first (shareFirst in share.ts).
*/
import { useMemo, useState } from 'react'
import { Check, Copy, Download, Link2, Mail, QrCode } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { plainQr } from './share'
import './share-ink.css'

const WA = (
  <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
    <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
  </svg>
)
const TG = (
  <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
    <path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 9-8.1c.4-.3-.1-.5-.6-.2L6.4 13 1.6 11.5c-1-.3-1-1 .2-1.5L20.6 2.8c.9-.3 1.6.2 1.3 1.5Z" />
  </svg>
)

/** Draw the QR and its title on white and save it as a PNG. */
async function downloadPng(svg: string, title: string) {
  const W = 640
  const H = 720
  const img = new Image()
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  await img.decode()
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, W, H)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(img, 40, 40, W - 80, W - 80)
  ctx.fillStyle = '#000000'
  ctx.font = '500 26px system-ui, sans-serif'
  ctx.textAlign = 'center'
  const line = title.length > 44 ? `${title.slice(0, 43)}…` : title
  ctx.fillText(line, W / 2, W + 28)
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))
  if (!blob) return
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${title.replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'nexoraguru'}-qr.png`
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

const pathOf = (url: string) => {
  try {
    const u = new URL(url)
    return `${u.host}${u.pathname}${u.search}`
  } catch {
    return url
  }
}

export function ShareSheetInk({ url, text, title, qrTitle }: { url: string; text: string; title: string; qrTitle?: string }) {
  const [copied, setCopied] = useState(false)
  const [qr, setQr] = useState(false)
  const [message, setMessage] = useState(text)
  const code = useMemo(() => (qr ? plainQr(url) : null), [qr, url])
  const full = message.trim() ? `${message.trim()} ${url}` : url
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      /* the field can be selected by hand */
    }
  }
  return (
    <div className="shi">
      <div className="shi-what">
        <span className="shi-what-icon" aria-hidden="true">
          <Icon icon={Link2} size={16} />
        </span>
        <span className="shi-what-text">
          <span className="shi-what-title">{title}</span>
          <span className="shi-what-path">{pathOf(url)}</span>
        </span>
      </div>

      <div className="shi-link">
        <input readOnly value={url} aria-label="Link" onFocus={(e) => e.currentTarget.select()} />
        <Button variant="secondary" size="sm" onClick={() => void copy()}>
          <Icon icon={copied ? Check : Copy} size={16} />
          {copied ? 'Copied' : 'Copy'}
        </Button>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? 'Link copied' : ''}
        </span>
      </div>

      <div className="shi-targets">
        <a className="shi-target" href={`https://wa.me/?text=${encodeURIComponent(full)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp">
          <span className="shi-tile">{WA}</span>
          <span aria-hidden="true">WhatsApp</span>
        </a>
        <a className="shi-target" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message.trim())}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Telegram">
          <span className="shi-tile">{TG}</span>
          <span aria-hidden="true">Telegram</span>
        </a>
        <a className="shi-target" href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(full)}`} aria-label="Share by email">
          <span className="shi-tile">
            <Icon icon={Mail} size={20} />
          </span>
          <span aria-hidden="true">Email</span>
        </a>
        <button type="button" className="shi-target" aria-pressed={qr} aria-label="Show a QR code" onClick={() => setQr(!qr)}>
          <span className="shi-tile">
            <Icon icon={QrCode} size={20} />
          </span>
          <span aria-hidden="true">QR</span>
        </button>
      </div>

      <label className="shi-msg">
        <span>Message</span>
        <input value={message} maxLength={200} onChange={(e) => setMessage(e.target.value)} />
      </label>

      {qr && code && (
        <figure className="shi-qr">
          <span className="shi-qr-code" role="img" aria-label={`QR code for ${title}`} dangerouslySetInnerHTML={{ __html: code.svg }} />
          <figcaption>{qrTitle ?? title}</figcaption>
          <Button variant="ghost" size="sm" onClick={() => void downloadPng(code.svg, qrTitle ?? title)}>
            <Icon icon={Download} size={16} />
            Download PNG
          </Button>
        </figure>
      )}
    </div>
  )
}
