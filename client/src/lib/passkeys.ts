// Passkeys in the browser (@simplewebauthn/browser, MIT). Server: src/routes/passkeys.js.
// The sign-in screen (phase 4) calls startConditional() on mount so the browser offers saved
// passkeys in the username field's autofill, and signInWithPasskey() for the explicit button.
// Settings → Sign-in and security calls createPasskey(). Passkeys are not offered inside the
// desktop app: its pages are served from 127.0.0.1, which can never match the site's relying party.
import { browserSupportsWebAuthn, browserSupportsWebAuthnAutofill, startAuthentication, startRegistration, WebAuthnAbortService } from '@simplewebauthn/browser'
import { inDesktopApp } from '@/lib/desktopApp'

type Json = Record<string, unknown>

async function post(path: string, body?: Json) {
  const r = await fetch(path, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
  const data = (await r.json().catch(() => ({}))) as Json
  return { status: r.status, data }
}

/** Passkeys can be used here (not inside the desktop app, and the browser supports WebAuthn). */
export const passkeysAvailable = () => !inDesktopApp() && browserSupportsWebAuthn()

export type PasskeySignIn = { ok: true; user: Json } | { ok: false; error: string; unknownCredential?: boolean; status: number }

async function signIn(useBrowserAutofill: boolean): Promise<PasskeySignIn> {
  const o = await post('/api/passkeys/login/options')
  if (o.status !== 200) return { ok: false, error: String(o.data.error ?? 'Passkeys are not available right now.'), status: o.status }
  const response = await startAuthentication({ optionsJSON: o.data.options as Parameters<typeof startAuthentication>[0]['optionsJSON'], useBrowserAutofill })
  const v = await post('/api/passkeys/login/verify', { response: response as unknown as Json })
  if (v.status === 200) return { ok: true, user: v.data.user as Json }
  if (v.data.unknownCredential) {
    // Tell the browser this passkey no longer exists here, where it supports it (Chrome 132+).
    const pkc = window.PublicKeyCredential as unknown as { signalUnknownCredential?: (o: { rpId: string; credentialId: string }) => Promise<void> }
    void pkc?.signalUnknownCredential?.({ rpId: location.hostname, credentialId: response.id }).catch(() => {})
  }
  return { ok: false, error: String(v.data.error ?? 'That passkey could not be checked.'), unknownCredential: !!v.data.unknownCredential, status: v.status }
}

/**
 * On the sign-in page's mount: the browser offers saved passkeys in the username field's autofill
 * (the field needs autocomplete="username webauthn"). Resolves null when nothing was chosen.
 */
export async function startConditional(): Promise<PasskeySignIn | null> {
  if (!passkeysAvailable() || !(await browserSupportsWebAuthnAutofill())) return null
  try {
    return await signIn(true)
  } catch (e) {
    const name = (e as { name?: string })?.name
    if (name === 'NotAllowedError' || name === 'AbortError') return null
    throw e
  }
}

/** The explicit "Sign in with a passkey" button: stops the autofill request first. */
export async function signInWithPasskey(): Promise<PasskeySignIn | null> {
  WebAuthnAbortService.cancelCeremony()
  try {
    return await signIn(false)
  } catch (e) {
    if ((e as { name?: string })?.name === 'NotAllowedError') return null
    throw e
  }
}

/** Add a passkey to the signed-in account. Returns its id and name, or an error to show. */
export async function createPasskey(name?: string): Promise<{ ok: true; id: string; name: string } | { ok: false; error: string } | null> {
  const o = await post('/api/passkeys/register/options')
  if (o.status !== 200) return { ok: false, error: String(o.data.error ?? 'Passkeys are not available right now.') }
  let response
  try {
    response = await startRegistration({ optionsJSON: o.data.options as Parameters<typeof startRegistration>[0]['optionsJSON'] })
  } catch (e) {
    const n = (e as { name?: string })?.name
    if (n === 'NotAllowedError' || n === 'AbortError') return null
    if (n === 'InvalidStateError') return { ok: false, error: 'This device already has a passkey for your account.' }
    throw e
  }
  const v = await post('/api/passkeys/register/verify', { response: response as unknown as Json, ...(name ? { name } : {}) })
  if (v.status !== 200) return { ok: false, error: String(v.data.error ?? 'That passkey could not be added.') }
  const pk = v.data.passkey as { id: string; name: string }
  return { ok: true, id: pk.id, name: pk.name }
}
