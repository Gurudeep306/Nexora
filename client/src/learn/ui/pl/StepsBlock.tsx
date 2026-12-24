import { Fragment, useMemo } from 'react'
import { ArrowRight, Check, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { getAlgorithm } from '../../engine/registry'
import { animationOf, fillInputs, type LangPack } from '../../content/languages/pack'
import { Inline } from '../../md'
import { rowsOfRun, rowsWritten, saidIn, type ShownRow, type StepBlock } from '../../ten'
import type { Said } from '../../types'
import { LIKE_ICONS } from './icons'
import { Beat, useTopicPack } from './packs'

/** The ten steps around the beats (docs/languages/PLAN.md §5): why, the rule with its reasons, a worked example, where it is used, mistakes and recap. */
export function StepsBlock({ b }: { b: StepBlock }) {
  const pack = useTopicPack()?.pack ?? null
  const S = ({ s }: { s: Said }) => <Inline text={saidIn(s, pack?.lang)} />
  switch (b.t) {
    case 'start':
      return (
        <Beat title={b.title} kind="start">
          <div className="pls-start" data-before={b.before || b.trouble ? '' : undefined}>
            <p className="pls-scene"><S s={b.scene} /></p>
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
            {(b.before || b.trouble) && (
              <dl className="pls-why pls-was">
                {b.before && <><dt>Before</dt><dd><S s={b.before} /></dd></>}
                {b.trouble && <><dt>The trouble</dt><dd><S s={b.trouble} /></dd></>}
              </dl>
            )}
            <dl className="pls-why pls-now-idea">
              <dt>The idea</dt>
              <dd className="pls-idea"><S s={b.idea} /></dd>
            </dl>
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
          {pack ? <Rows b={b} pack={pack} /> : <div className="plb-wait" style={{ blockSize: 320 }} aria-busy="true" aria-label={`Loading: ${b.title}`} />}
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

function Rows({ b, pack }: { b: Extract<StepBlock, { t: 'worked' }>; pack: LangPack }) {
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
