import { Fragment, useMemo } from 'react'
import { ArrowRight, Check, ChevronRight, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { getAlgorithm } from '../../engine/registry'
import { animationOf, fillInputs, type LangPack } from '../../content/languages/pack'
import { Inline } from '../../md'
import { rowsOfRun, rowsWritten, saidIn, type ShownRow, type StepBlock } from '../../ten'
import type { Said, TryItem } from '../../types'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { LIKE_ICONS } from './icons'
import { Beat, useTopicPack } from './packs'

/** The ten steps around the beats (docs/languages/PLAN.md §5): why, the rule with its reasons, a worked example, where it is used, mistakes and recap. */
export function StepsBlock({ b }: { b: StepBlock }) {
  const pack = useTopicPack()?.pack ?? null
  const S = ({ s }: { s: Said }) => <Inline text={saidIn(s, pack?.lang)} />
  switch (b.t) {
    case 'opening':
      return (
        <Beat title={b.title} kind="opening">
          <dl className="pls-opening">
            {b.points.map(([icon, label, text], i) => (
              <div key={i}>
                {LIKE_ICONS[icon] && <Icon icon={LIKE_ICONS[icon]} size={20} />}
                <dt><S s={label} /></dt>
                <dd><S s={text} /></dd>
              </div>
            ))}
          </dl>
          <h3 className="pls-sub">Where this part takes you</h3>
          <ol className="pls-stops">
            {b.stops.map(([name, then], i) => (
              <li key={i}><span className="pls-n" aria-hidden="true">{i + 1}</span><p className="pls-act">{name}</p><p className="pls-because"><S s={then} /></p></li>
            ))}
          </ol>
        </Beat>
      )
    case 'reason':
      return (
        <Beat title={b.title ?? 'How to think of it yourself'} kind="reason">
          <ol className="pls-reason">
            {b.steps.map(([ask, answer], i) => (
              <li key={i}><p className="pls-act"><S s={ask} /></p><p className="pls-because"><S s={answer} /></p></li>
            ))}
          </ol>
        </Beat>
      )
    case 'tries':
      return (
        <Beat title={b.title ?? 'More examples: try, then open'} kind="tries">
          <div className="pls-tries">
            {b.items.map((x, i) => (
              <Collapsible key={i} className="pls-try">
                <CollapsibleTrigger className="pls-try-t">
                  <span><b><S s={x.title} /></b> <span className="pls-try-q"><S s={x.ask} /></span></span>
                  <Icon icon={ChevronRight} size={16} className="plb-deeper-i" />
                </CollapsibleTrigger>
                <CollapsibleContent className="pls-try-b">
                  {'work' in x ? (
                    <ol className="pls-steps">
                      {x.work.map((w, k) => <li key={k}><span className="pls-n" aria-hidden="true">{k + 1}</span><p className="pls-because"><S s={w} /></p></li>)}
                    </ol>
                  ) : (
                    pack && <Rows b={x} pack={pack} />
                  )}
                  <p className="pls-try-a"><b>Answer:</b> <S s={x.answer} /></p>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </div>
        </Beat>
      )
    case 'start':
      return (
        <Beat title={b.title} kind="start">
          <div className="pls-start">
            <div className="pls-told">
              <p className="pls-scene"><S s={b.scene} /></p>
              <dl className="pls-why">
                {b.before && <><dt>Before</dt><dd><S s={b.before} /></dd></>}
                {b.trouble && <><dt>The trouble</dt><dd><S s={b.trouble} /></dd></>}
                <dt>The idea</dt>
                <dd className="pls-idea"><S s={b.idea} /></dd>
              </dl>
            </div>
            <figure className="pls-like">
              <figcaption className="pls-like-head">
                <span>Everyday</span>
                <span>In the program</span>
              </figcaption>
              <ul>
                {b.like.map(([icon, thing, place], i) => (
                  <li key={i}>
                    <span className="pls-thing">
                      {LIKE_ICONS[icon] && <Icon icon={LIKE_ICONS[icon]} size={20} />}
                      <span><S s={thing} /></span>
                    </span>
                    <Icon icon={ArrowRight} size={16} className="pls-to" label="is like" />
                    <span className="pls-place"><S s={place} /></span>
                  </li>
                ))}
              </ul>
              {b.but && <p className="pls-but"><S s={b.but} /></p>}
            </figure>
          </div>
          {!!b.terms?.length && (
            <dl className="pls-terms" aria-label="Words you need">
              {b.terms.map(([term, meaning], i) => (
                <div key={i}><dt><S s={term} /></dt><dd><S s={meaning} /></dd></div>
              ))}
            </dl>
          )}
        </Beat>
      )
    case 'recipe':
      return (
        <Beat title={b.title} kind="recipe">
          <ol className="pls-steps">
            {b.steps.map(([act, why], i) => (
              <li key={i}>
                <span className="pls-n" aria-hidden="true">{i + 1}</span>
                <p className="pls-act"><S s={act} /></p>
                <p className="pls-because"><S s={why} /></p>
              </li>
            ))}
          </ol>
        </Beat>
      )
    case 'worked':
      return (
        <Beat title={b.title} say={<S s={b.goal} />} kind="worked">
          {pack ? <Rows b={b} pack={pack} /> : <div className="plb-wait" role="status" style={{ blockSize: 320 }} aria-busy="true" aria-label={`Loading: ${b.title}`} />}
        </Beat>
      )
    case 'use':
      return (
        <Beat title={b.title ?? 'Where you will use it'} kind="use">
          <dl className="pls-uses">
            {b.good.map(([where, how], i) => (
              <div key={i}><dt><S s={where} /></dt><dd><S s={how} /></dd></div>
            ))}
          </dl>
          <h3 className="pls-sub">When something else is better</h3>
          <ul className="pls-list">{b.avoid.map((x, i) => <li key={i}><S s={x} /></li>)}</ul>
        </Beat>
      )
    case 'recap':
      return (
        <Beat title="Common mistakes" kind="recap">
          <ul className="pls-mistakes">
            {b.mistakes.map(([wrong, seen, right], i) => (
              <li key={i}>
                <p><Icon icon={X} size={16} className="pls-no" label="Mistake:" /><span><S s={wrong} /></span></p>
                <p className="pls-seen"><span><S s={seen} /></span></p>
                <p><Icon icon={Check} size={16} className="pls-yes" label="Instead:" /><span><S s={right} /></span></p>
              </li>
            ))}
          </ul>
          <div className="pls-recap">
            <h2 className="plb-h">In short</h2>
            <ul className="pls-list">{b.points.map((x, i) => <li key={i}><S s={x} /></li>)}</ul>
          </div>
        </Beat>
      )
  }
}

function Rows({ b, pack }: { b: Extract<StepBlock, { t: 'worked' }> | Extract<TryItem, { algo: string }>; pack: LangPack }) {
  const rows = useMemo<ShownRow[]>(() => {
    if ('rows' in b) return rowsWritten(b.rows, pack.lang)
    const [algo, own] = [getAlgorithm(b.algo), pack.animations[b.algo]]
    return algo && own !== undefined ? rowsOfRun(algo, animationOf(own), pack.lang, b.input, fillInputs) : []
  }, [b, pack])
  return (
    <ol className="pls-rows">
      {rows.map((r, i) => (
        <li key={i}>
          <span className="pls-n" aria-hidden="true">{i + 1}</span>
          <div className="pls-row">
            <p><Inline text={r.text} /></p>
            {(r.now.length > 0 || r.out !== undefined) && (
              <p className="pls-now">
                {r.now.map((v) => (
                  <Fragment key={v.name}>
                    <span className="pls-var" data-fresh={v.fresh || undefined}>{v.name} = {v.value}</span>{' '}
                  </Fragment>
                ))}
                {r.out !== undefined && <span className="pls-out"><span className="pls-out-l">prints</span> {r.out}</span>}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
