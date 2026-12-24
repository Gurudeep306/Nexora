/* The figures of chapter 9, TCP and UDP (docs/ui/network-figures.md). */
import type { Views } from '../../compiler/view.ts'
import { acts } from '../transport/download.ts'
import { oldSyn, talkView, twoMsl } from '../transport/talks.ts'

export const views: Views = { talk: talkView, 'old-syn': oldSyn, 'two-msl': twoMsl, ...acts }
