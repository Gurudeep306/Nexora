/* Nexora Motion, compiler: the pictures of chapter 3 (Part B). The work is in ../repair/; how to write one: docs/ui/compiler-figures.md. */
import { view, type View, type Views } from '../view.ts'
import { ambiguityViews } from '../repair/ambiguity.ts'
import { precedenceViews } from '../repair/precedence.ts'
import { recursionViews } from '../repair/recursion.ts'
import { writeViews } from '../repair/write.ts'

export const views: Views = Object.fromEntries(Object.entries({ ...ambiguityViews, ...precedenceViews, ...recursionViews, ...writeViews }).map(([name, v]) => [name, view(v as unknown as View)]))
