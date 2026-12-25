import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { readonlyPage, referencesPage, sharingPage, stringsPage, valuesPage } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-passing',
  title: 'Copies and references',
  blurb: 'What a call really hands over: a copy, a way to the caller\'s own variable, or a list that both can change.',
  pages: [valuesPage, referencesPage, sharingPage, readonlyPage, stringsPage],
  questions,
  algorithms,
})
