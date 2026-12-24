import type { ComponentProps } from 'react'
import { questionIn } from '../../content/languages/pack'
import { plInfo } from '../../content/languages/langs'
import { QuestionCard } from '../QuestionCard'
import { useAnswered, useTopicPack } from './packs'

/** A question from the bank, asked in the reader's language where the topic's pack has it. */
export function LocalQuestion({ q, ...rest }: ComponentProps<typeof QuestionCard>) {
  const pack = useTopicPack()?.pack ?? null
  const answered = useAnswered()
  return <QuestionCard key={pack?.lang} onAnswer={(ok, choice) => answered('q', q.id, ok, { pick: choice === null ? undefined : String(choice), page: q.page })} q={questionIn(q, pack, pack ? plInfo(pack.lang).editor : '')} {...rest} />
}
