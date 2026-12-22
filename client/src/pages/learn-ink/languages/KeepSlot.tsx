/* The place for "Keep it" under Continue (parts.ts): nothing until the card exists and has loaded. */
import { useEffect, useState, type ComponentType } from 'react'
import type { PlLang } from '@/learn/content/languages/langs'
import { loadKeepIt } from './parts'

export function KeepSlot({ lang }: { lang: PlLang }) {
  const [Card, setCard] = useState<ComponentType<{ lang: PlLang }> | null>(null)
  useEffect(() => {
    let live = true
    // An extra: if it doesn't load, the page is whole without it.
    loadKeepIt?.().then(
      (m) => live && setCard(() => m.default),
      () => undefined,
    )
    return () => {
      live = false
    }
  }, [])
  return Card && <Card lang={lang} />
}
