import { useCallback, useSyncExternalStore } from 'react'
import { Dropdown } from '@/components/sc/dropdown'
import { Segmented } from '@/components/sc/segmented'
import { useViewport } from '@/components/shell/useViewport'
import { plInfo, type PlLang } from '../../content/languages/langs'

/*
  The language a reader moves to, picked once for the whole stop and kept on
  the device. MoveBlock, a make with `translate` and a bridge with `next`
  share the choice.
*/

const KEY = 'nexora:pl:next'
const EVENT = 'nexora:pl:next'
let here: string | null = null

function read(): string | null {
  try {
    return localStorage.getItem(KEY) ?? here
  } catch {
    return here
  }
}
function listen(changed: () => void) {
  window.addEventListener(EVENT, changed)
  window.addEventListener('storage', changed)
  return () => {
    window.removeEventListener(EVENT, changed)
    window.removeEventListener('storage', changed)
  }
}

/** The next language, never the reader's own; without a choice, one that differs a lot. */
export function useTarget(mine: PlLang, langs: PlLang[]): [PlLang, (l: PlLang) => void] {
  const chosen = useSyncExternalStore(listen, read)
  const others = langs.filter((l) => l !== mine)
  const usual: PlLang = mine === 'python' || mine === 'js' ? 'go' : 'python'
  const to = others.find((l) => l === chosen) ?? others.find((l) => l === usual) ?? others[0] ?? mine
  const pick = useCallback((l: PlLang) => {
    here = l
    try {
      localStorage.setItem(KEY, l)
    } catch {
      /* the choice lasts for this visit */
    }
    window.dispatchEvent(new Event(EVENT))
  }, [])
  return [to, pick]
}

export function TargetPick({ mine, langs, to, pick }: { mine: PlLang; langs: PlLang[]; to: PlLang; pick: (l: PlLang) => void }) {
  const phone = useViewport() === 'phone'
  const others = langs.filter((l) => l !== mine)
  return (
    <div className="plb-bridge-pick">
      <span className="plb-quiet">{plInfo(mine).label} to</span>
      {phone ? (
        <Dropdown aria-label="Your next language" value={to} onChange={(e) => pick(e.target.value as PlLang)} options={others.map((l) => ({ value: l, label: plInfo(l).label }))} />
      ) : (
        <Segmented size="sm" label="Your next language" value={to} onValueChange={(v) => pick(v as PlLang)} options={others.map((l) => ({ value: l, label: plInfo(l).label, content: plInfo(l).label }))} />
      )}
    </div>
  )
}
