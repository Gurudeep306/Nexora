/*
  Nexora Motion, network: the pictures of chapter 13 (the whole journey). The work is in
  ../journey/. How to write one: docs/ui/network-figures.md.
*/
import type { Views } from '../../compiler/view.ts'
import { views as click } from '../journey/click.ts'
import { views as wire } from '../journey/wire.ts'

export const views: Views = { ...click, ...wire }
