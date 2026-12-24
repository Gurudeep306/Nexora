/* The figures of chapter 4, Flow control on a link (docs/ui/network-figures.md). The work is in ../link/. */
import type { Views } from '../../compiler/view.ts'
import { views as protocols } from '../link/protocols.ts'
import { views as scenes } from '../link/scenes.ts'

export const views: Views = { ...protocols, ...scenes }
