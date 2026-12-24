import { Link } from 'react-router-dom'
import { ArrowRight, ChevronRight } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import type { ReactNode } from 'react'
import type { Block } from '../../types'
import { findPlTopic } from '../../content/languages/registry'
import { plInfo } from '../../content/languages/langs'
import { Inline } from '../../md'
import { InkLabBlock } from '../InkLabBlock'
import { SyntaxBlock } from './SyntaxBlock'
import { BridgeBlock } from './BridgeBlock'
import { BreakItBlock } from './BreakItBlock'
import { ProjectBlock } from './ProjectBlock'
import { ArrangeBlock } from './ArrangeBlock'
import { MakeBlock } from './MakeBlock'
import { MoveBlock } from './MoveBlock'
import { ReviewBlock } from './ReviewBlock'
import { StepsBlock } from './StepsBlock'
import { Beat, FromPack, useAnswered, useTopicPack } from './packs'
import './pl-ink.css'

type PlBlock = Extract<Block, { t: 'syntax' | 'bridge' | 'breakit' | 'project' | 'arrange' | 'make' | 'review' | 'move' | 'deeper' | 'door' | 'opening' | 'start' | 'reason' | 'tries' | 'recipe' | 'worked' | 'use' | 'recap' } | { t: 'lab'; id: string }>

/** The languages course's lesson blocks (docs/languages/PLAN.md §5). `render` draws the blocks inside a fold. */
export default function PlBlockView({ b, render }: { b: PlBlock; render: (b: Block, i: number) => ReactNode }) {
  const answered = useAnswered()
  switch (b.t) {
    case 'opening':
    case 'start':
    case 'reason':
    case 'tries':
    case 'recipe':
    case 'worked':
    case 'use':
    case 'recap':
      return <StepsBlock b={b} />
    case 'syntax':
      return <SyntaxBlock id={b.id} title={b.title} />
    case 'bridge':
      return <BridgeBlock id={b.id} next={b.next} title={b.title} rows={b.rows} />
    case 'breakit':
      return <BreakItBlock id={b.id} title={b.title} say={b.say} stdin={b.stdin} />
    case 'project':
      return <ProjectBlock id={b.id} title={b.title} say={b.say} />
    case 'arrange':
      return <ArrangeBlock id={b.id} title={b.title} goal={b.goal} stdin={b.stdin} />
    case 'make':
      return <MakeBlock {...b} />
    case 'move':
      return <MoveBlock b={b} />
    case 'review':
      return <ReviewBlock b={b} />
    case 'door':
      return <Door b={b} />
    case 'deeper':
      return (
        <Collapsible className="plb plb-deeper" data-beat="deeper">
          <CollapsibleTrigger className="plb-deeper-t">
            <Icon icon={ChevronRight} size={16} className="plb-deeper-i" /> <span>Go deeper: {b.title}</span>
          </CollapsibleTrigger>
          <CollapsibleContent className="plb-deeper-b">{b.blocks.map(render)}</CollapsibleContent>
        </Collapsible>
      )
    case 'lab':
      return (
        <FromPack pick={(p) => p.labs[b.id]} title={b.title} height={260}>
          {(lab, pack) => {
            const ask = { ...b.ask, ...lab.ask }
            return (
            <Beat title={b.title} kind="lab">
              <div className="plb-card">
                <InkLabBlock key={pack.lang} code={{ [pack.lang]: lab.code.trimEnd() }} out={{ [pack.lang]: lab.out }} stdin={b.stdin} ask={ask} onGuess={(i) => answered('lab', b.id, i === ask.answer, { pick: String(i) })} />
              </div>
            </Beat>
            )
          }}
        </FromPack>
      )
  }
}

/** A way into another stop or a track's chapter, once it is written. */
function Door({ b }: { b: Extract<Block, { t: 'door' }> }) {
  const t = useTopicPack()
  const to = findPlTopic(b.topic)
  if (!to?.load || (b.langs && t?.pack && !b.langs.includes(t.pack.lang))) return null
  return (
    <p className="plb plb-door">
      <Inline text={b.say} />{' '}
      <Link to={`/learn/languages/${b.topic}`}>
        {to.title}
        {b.langs?.length === 1 ? ` in ${plInfo(b.langs[0]).label}` : ''} <Icon icon={ArrowRight} size={16} />
      </Link>
    </p>
  )
}
