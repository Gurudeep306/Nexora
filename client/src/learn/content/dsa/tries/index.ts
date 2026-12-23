import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'

export default assembleTopic({
  id: 'tries',
  title: 'Tries',
  blurb: 'Prefix trees for words, autocomplete, word search, and binary tries for maximum XOR.',
  pages: [],
  questions: [],
  algorithms: [...algorithms1, ...algorithms2],
})
