import { useMemo, useState } from 'react'
import { Segmented } from '@/components/sc/segmented'
import type { PackReview } from '../../content/languages/pack'
import { plInfo, type PlLang } from '../../content/languages/langs'
import { lookAt } from '../../ownCode'
import type { Block } from '../../types'
import { CodeMorph } from './Code'
import { usePassed } from './passed'
import { Beat, FromPack } from './packs'

type Review = Extract<Block, { t: 'review' }>

/**
 * The end of a project: what a reader of the program would ask. First what can
 * be counted in the student's own last step, then each question with a piece
 * of the program before and after, one turning into the other.
 */
export function ReviewBlock({ b }: { b: Review }) {
  return (
    <FromPack pick={(p) => p.reviews?.[b.id]} title={b.title} height={320}>
      {(points, pack, topic) => (
        <Beat title={b.title} kind="review">
          <div className="plb-card" key={pack.lang}>
            <Yours topic={topic} make={b.make} lang={pack.lang} />
            {b.points.map((p) => (
              <Point key={p.id} ask={p.ask} code={points[p.id]} lang={pack.lang} />
            ))}
          </div>
        </Beat>
      )}
    </FromPack>
  )
}

function Yours({ topic, make, lang }: { topic: string; make: string; lang: PlLang }) {
  const code = usePassed(topic, make, lang)
  const own = useMemo(() => (code === null ? null : lookAt(code, lang)), [code, lang])
  if (!own) return <p className="plb-quiet">Pass the last step in {plInfo(lang).label}, and your own program is looked at here.</p>
  const { longest, twice, letters } = own
  return (
    <dl className="plb-facts" aria-label="Your own program">
      <div>
        <dt>Your longest part</dt>
        <dd>
          {longest.name ? <code>{longest.name}</code> : 'Outside the functions'}: {longest.lines} lines
        </dd>
      </div>
      <div>
        <dt>Said twice</dt>
        <dd>{!twice ? 'Nothing found' : twice.lines === 1 ? `Line ${twice.first} again in line ${twice.second}` : `Lines ${twice.first} to ${twice.first + twice.lines - 1} again from line ${twice.second}`}</dd>
      </div>
      <div>
        <dt>Names of one letter</dt>
        <dd>
          {letters.length
            ? letters.map((l, i) => (
                <span key={l}>
                  {i > 0 && ', '}
                  <code>{l}</code>
                </span>
              ))
            : 'None to explain'}
        </dd>
      </div>
    </dl>
  )
}

function Point({ ask, code, lang }: { ask: string; code: PackReview[string]; lang: PlLang }) {
  const [side, setSide] = useState<'before' | 'after'>('before')
  return (
    <div className="plb-point">
      <div className="plb-point-head">
        <h3 className="plb-point-ask">{ask}</h3>
        <Segmented
          size="sm"
          label={ask}
          value={side}
          onValueChange={(v) => setSide(v as 'before' | 'after')}
          options={[
            { value: 'before', label: 'Before', content: 'Before' },
            { value: 'after', label: 'After', content: 'After' },
          ]}
        />
      </div>
      <CodeMorph code={flush(code[side])} lang={lang} />
    </div>
  )
}

/** A piece from the middle of a program, moved to the left edge. */
function flush(code: string): string {
  const lines = code.trimEnd().split('\n')
  const by = Math.min(...lines.filter((l) => l.trim()).map((l) => l.search(/\S/)))
  return lines.map((l) => l.slice(by)).join('\n')
}
