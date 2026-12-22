import type { ComponentProps } from 'react'
import { questionIn } from '../../content/languages/pack'
import { plInfo } from '../../content/languages/langs'
import { QuestionCard } from '../QuestionCard'
import { useTopicPack } from './packs'

/** A question from the bank, asked in the reader's language where the topic's pack has it. */
export function LocalQuestion({ q, ...rest }: ComponentProps<typeof QuestionCard>) {
  const pack = useTopicPack()?.pack ?? null
  return <QuestionCard key={pack?.lang} q={questionIn(q, pack, pack ? plInfo(pack.lang).editor : '')} {...rest} />
}
