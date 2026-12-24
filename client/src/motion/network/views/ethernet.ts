/* The figures of chapter 5, Ethernet and switches (docs/ui/network-figures.md). The work is in ../ethernet/. */
import type { Views } from '../../compiler/view.ts'
import { frameViews } from '../ethernet/frame.ts'
import { switchViews } from '../ethernet/switches.ts'
import { treeViews } from '../ethernet/tree.ts'

export const views: Views = { ...frameViews, ...switchViews, ...treeViews }
