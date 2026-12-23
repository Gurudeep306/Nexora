/*
  Admin → Jobs: a company's logo chosen by staff (src/jobs/logo.js). The image
  is checked on the server (PNG, JPEG, WebP, GIF or a plain SVG; 300 KB at most;
  at least 96 px wide), saved in the database under that company and shown
  instead of any fetched logo. Remove goes back to the automatic sources.
  Used in the Companies list and, optionally, in Add opening.
*/
import { useId, useRef, useState } from 'react'
import { Button } from '@/components/sc/button'
import { apiUrl, api } from '@/lib/api'

export const LOGO_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml'
const MAX = 300 * 1024

/** Upload a logo for a company. Throws an Error with the server's plain message. */
export async function uploadCompanyLogo(companyId: string, file: File): Promise<void> {
  if (file.size > MAX) throw new Error('The image is larger than 300 KB. Use a smaller one.')
  const res = await fetch(apiUrl(`/api/jobs/admin/companies/${encodeURIComponent(companyId)}/logo`), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  })
  if (!res.ok) {
    let msg = `Upload failed (${res.status}).`
    try {
      msg = ((await res.json()) as { error?: string }).error || msg
    } catch {
      /* keep the plain message */
    }
    throw new Error(msg)
  }
}

/** The company's current logo as students see it, with a version so a new upload shows at once. */
export function LogoThumb({ id, name, v }: { id: string; name: string; v?: number }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className="jbk-logo" aria-hidden="true">
      {failed ? (
        <span>{name.slice(0, 1).toUpperCase()}</span>
      ) : (
        <img src={apiUrl(`/api/jobs/logo/${encodeURIComponent(id)}${v ? `?v=${v}` : ''}`)} alt="" loading="lazy" onError={() => setFailed(true)} onLoad={(e) => (e.currentTarget.naturalWidth === 0 ? setFailed(true) : undefined)} />
      )}
    </span>
  )
}

/** Upload or remove a company's logo, in one row. */
export function CompanyLogoControl({ id, name, source, onChange }: { id: string; name: string; source: string | null; onChange: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const fieldId = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [v, setV] = useState(0)
  const pick = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      await uploadCompanyLogo(id, file)
      setV(Date.now())
      onChange()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }
  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await api.delete(`/api/jobs/admin/companies/${encodeURIComponent(id)}/logo`)
      setV(Date.now())
      onChange()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <span className="jbk-logoctl">
      <LogoThumb key={v} id={id} name={name} v={v} />
      <input ref={input} id={fieldId} type="file" accept={LOGO_ACCEPT} hidden onChange={(e) => void pick(e.target.files?.[0])} aria-label={`Logo file for ${name}`} />
      <Button size="sm" variant="ghost" disabled={busy} onClick={() => input.current?.click()} aria-label={`${source === 'staff' ? 'Replace' : 'Upload'} the logo of ${name}`}>
        {busy ? 'Saving…' : source === 'staff' ? 'Replace' : 'Upload'}
      </Button>
      {source === 'staff' && (
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => void remove()} aria-label={`Remove the uploaded logo of ${name}`}>
          Remove
        </Button>
      )}
      {error && <span className="jbk-error" role="alert">{error}</span>}
    </span>
  )
}
