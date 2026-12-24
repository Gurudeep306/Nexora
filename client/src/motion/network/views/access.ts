/* The figures of chapter 5, Medium access (docs/ui/network-figures.md). The work is in ../access/. */
import type { Views } from '../../compiler/view.ts'
import { againViews } from '../access/again.ts'
import { airViews } from '../access/air.ts'
import { alohaViews } from '../access/aloha.ts'
import { cableViews } from '../access/cable.ts'
import { shareViews } from '../access/share.ts'
import { storyViews } from '../access/story.ts'
import { turnViews } from '../access/turns.ts'

export const views: Views = { ...shareViews, ...alohaViews, ...cableViews, ...againViews, ...airViews, ...turnViews, ...storyViews }
