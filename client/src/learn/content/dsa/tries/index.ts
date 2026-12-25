import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { autocomplete, chapterTest, cheatsheet, insertSearch, prefixTree, wordSearch, xorTrie } from './pages'
import { codeQuestions } from './problems'
import { questions } from './questions'
import { scenes } from './scenes'
import { stories } from './stories'

export default assembleTopic({
  id: 'tries',
  title: 'Tries',
  blurb: 'Prefix trees for words, autocomplete, word search, and binary tries for maximum XOR.',
  pages: [prefixTree, insertSearch, autocomplete, wordSearch, xorTrie, cheatsheet, chapterTest],
  questions,
  codeQuestions,
  algorithms: [...stories, ...scenes, ...algorithms1, ...algorithms2],
})
