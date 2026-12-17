/*
  Unsent drafts kept on this device, one per key (docs/redesign/05 §8.4).
  Messages keeps one per chat (`chatDraftKey`); the chat list shows them as
  "Draft: …". Writing one tells the page (`DRAFT_EVENT`) so the list updates.
*/
import { useEffect, useState } from 'react'

export const DRAFT_EVENT = 'nexora:draft'
export const chatDraftKey = (id: number) => `nexora:chat-draft:${id}`

export function readDraft(key: string): string {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

export function writeDraft(key: string, value: string) {
  try {
    const before = localStorage.getItem(key) ?? ''
    if (value.trim()) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
    if (before.trim() !== value.trim()) window.dispatchEvent(new CustomEvent(DRAFT_EVENT, { detail: key }))
  } catch {
    /* a private window keeps no drafts */
  }
}

/** The drafts for these keys, kept current as they are written. */
export function useDrafts(keys: string[]): Record<string, string> {
  const joined = keys.join('\n')
  const read = () => Object.fromEntries(keys.map((k) => [k, readDraft(k)]).filter(([, v]) => v.trim()))
  const [drafts, setDrafts] = useState<Record<string, string>>(read)
  useEffect(() => {
    const update = () => setDrafts(read())
    update()
    window.addEventListener(DRAFT_EVENT, update)
    window.addEventListener('storage', update)
    return () => {
      window.removeEventListener(DRAFT_EVENT, update)
      window.removeEventListener('storage', update)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joined])
  return drafts
}
