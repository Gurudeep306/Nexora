/*
  Nexora Motion, network: the pictures of chapter 12 (applications). The work is in
  ../app/. How to write one: docs/ui/network-figures.md.
*/
import type { Views } from '../../compiler/view.ts'
import { views as mail } from '../app/mail.ts'
import { views as present } from '../app/present.ts'
import { views as protocols } from '../app/protocols.ts'
import { views as web } from '../app/pictures.ts'

export const views: Views = { ...web, ...mail, ...protocols, ...present }
