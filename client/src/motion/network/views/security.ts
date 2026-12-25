/*
  Nexora Motion, network: the pictures of chapter 13 (security). The work is in
  ../security/. How to write one: docs/ui/network-figures.md.
*/
import type { Views } from '../../compiler/view.ts'
import { views as guard } from '../security/guard.ts'
import { views as keys } from '../security/keys.ts'

export const views: Views = { ...keys, ...guard }
