/*
  A named way back on Community's inner pages (a post, a hashtag): "← Back to Community". The owner
  couldn't find a way back from them (2026-12-19), and an icon alone was easy to miss. Goes where
  useSmartBack says: the page you came from in this tab, else one level up.
*/
import { ArrowLeft } from '@/components/icon/lucide'
import { useSmartBack } from '@/lib/backNav'
import './back-link.css'

export function BackLink() {
  const back = useSmartBack()
  return (
    <button type="button" className="sbk" onClick={back.go}>
      <ArrowLeft className="size-4" aria-hidden="true" />
      <span>{back.label}</span>
    </button>
  )
}
