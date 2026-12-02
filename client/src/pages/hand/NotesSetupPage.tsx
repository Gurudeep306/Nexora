import { useEffect, useState } from 'react'
import { LogoMark } from '@/components/brand/Logo'
import { notesShortcutUrl } from '@/components/hand/api'
import { DeviceMessage } from './PadPage'
import './hand.css'

/*
  Opened on the iPad from the QR in "Write by hand → iPad Notes", once per
  iPad. The member's personal key rides in the #fragment (k), which the
  browser never sends to a server; the Shortcut's iCloud link is fetched
  (it is public). Two taps: copy
  the key, add the Shortcut (Shortcuts then asks for the key: paste it).
  After that, pages are shared from Notes → Share → NexoraGuru.
*/

const ICLOUD_SHORTCUT = /^https:\/\/www\.icloud\.com\/shortcuts\/[A-Za-z0-9]+\/?$/

function readKey() {
  const key = new URLSearchParams(window.location.hash.slice(1)).get('k') || ''
  return /^nk_[A-Za-z0-9_-]{40,60}$/.test(key) ? key : ''
}

export default function NotesSetupPage() {
  const [key] = useState(readKey)
  const [copied, setCopied] = useState(false)
  // undefined while loading; '' when the team hasn't published it yet.
  const [shortcut, setShortcut] = useState<string | undefined>(undefined)
  useEffect(() => {
    document.title = 'Connect iPad Notes · NexoraGuru'
    notesShortcutUrl()
      // Only Apple's iCloud Shortcut links are opened from here.
      .then((u) => setShortcut(u && ICLOUD_SHORTCUT.test(u) ? u : ''))
      .catch(() => setShortcut(''))
  }, [])

  if (!key) return <DeviceMessage title="This setup code is incomplete" body="On your computer, open a question → Write by hand → iPad Notes, and scan the code again." />

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(key)
      setCopied(true)
    } catch {
      window.prompt('Copy your key:', key)
    }
  }

  return (
    <main className="hw-msg">
      <div className="hw-msg-card hw-notes-setup">
        <LogoMark size={40} intro={false} />
        <h1>Connect iPad Notes</h1>
        <p>Write in the Notes app with Apple Pencil, then share each page to NexoraGuru. It lands on the question open on your computer.</p>
        <ol className="hw-notes-steps">
          <li>
            <span>Copy your personal key.</span>
            <button type="button" className="hw-btn" onClick={() => void copy()}>
              {copied ? 'Key copied' : 'Copy key'}
            </button>
          </li>
          <li>
            <span>Add the NexoraGuru shortcut. When Shortcuts asks for your key, paste it.</span>
            {shortcut === undefined ? null : shortcut ? (
              <a className="hw-btn hw-btn-main" href={shortcut}>
                Add the shortcut
              </a>
            ) : (
              <span className="hw-notes-missing">The shortcut isn't published yet. The team is adding it.</span>
            )}
          </li>
          <li>
            <span>In Notes, tap Share, then NexoraGuru. You can close this page.</span>
          </li>
        </ol>
        <p className="hw-notes-fine">The key can only add handwritten pages, for you. Keep it to yourself; you can switch it off from your computer.</p>
      </div>
    </main>
  )
}
