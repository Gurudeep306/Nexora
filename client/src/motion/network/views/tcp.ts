/* The figures of chapter 9, TCP and UDP (docs/ui/network-figures.md). */
import type { Views } from '../../compiler/view.ts'
import { acts } from '../transport/download.ts'
import { talkView } from '../transport/talks.ts'

export const views: Views = { talk: talkView, ...acts }
