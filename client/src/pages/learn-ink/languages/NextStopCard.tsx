/*
  Continue: the one main action of the course's pages. The next stop, how far
  into it you are, and its first idea in the language you picked (a line that
  runs, from compare-data.ts), so changing the language changes the card.
*/
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { ProgressRing } from '@/components/learn-kit'
import { plInfo, type PlLang } from '@/learn/content/languages/langs'
import { peek } from './compare'
import type { Stop } from './course'
import { Tokens } from './Tokens'
import { useResume } from './useResume'

export function NextStopCard({ lang, next, done, total, started }: { lang: PlLang; next?: Stop; done: number; total: number; started: boolean }) {
  const label = plInfo(lang).label
  const go = useResume(next)
  if (!next)
    return (
      <section className="pm-card lh-next" aria-labelledby="lh-next-h">
        <div className="lh-next-main">
          <h2 id="lh-next-h" className="lh-next-title">
            You have read everything written so far
          </h2>
          <p className="lh-next-line">
            {done} of {total} stops in {label}. New ones appear here as they are finished.
          </p>
        </div>
      </section>
    )
  const p = peek(next.id, lang)
  return (
    <section className="pm-card lh-next" aria-labelledby="lh-next-h" data-peek={p ? '' : undefined}>
      <div className="lh-next-main">
        <p className="lh-next-kicker">{started ? 'Next for you' : 'Start here'}</p>
        <h2 id="lh-next-h" className="lh-next-title">
          {next.title}
        </h2>
        <div className="lh-next-acts">
          <Button variant="primary" nativeButton={false} render={<Link {...go} />}>
            {started ? 'Continue' : 'Start'}
            <span className="sr-only">: {next.title}</span>
          </Button>
          {started ? (
            <span className="lh-next-prog">
              <ProgressRing value={total ? done / total : 0} size={24} stroke={3} label={`${done} of ${total} stops done`} />
              <span className="t-num" aria-hidden="true">
                {done} of {total} stops done
              </span>
            </span>
          ) : (
            <span className="lh-next-prog t-num">{next.pages} short pages</span>
          )}
        </div>
      </div>
      {p && (
        <figure className="lh-peek" aria-label={`${p.job}, in ${label}`}>
          <figcaption className="lh-peek-cap">
            <span>{p.job}</span>
            <span className="lh-peek-lang">{label}</span>
          </figcaption>
          <div key={lang} className="lh-peek-body">
            <code className="lh-peek-code" translate="no">
              <Tokens code={p.code} lang={lang} />
            </code>
            <samp className="lh-peek-out">
              <span className="sr-only">gives </span>
              {p.result}
            </samp>
          </div>
        </figure>
      )}
    </section>
  )
}
