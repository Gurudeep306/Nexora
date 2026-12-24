import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-classes',
  title: 'Classes',
  blurb: 'class syntax over prototypes: extends, super, private fields.',
  pages,
  questions,
  algorithms,
})
