import { assembleTopic } from '../../assemble'
import { algorithmsIntro } from './algorithms-intro'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { exchangeArguments, greedyChoice, intervalScheduling, jumpsGas } from './pages1'
import { chapterTest, cheatsheet, greedyFails, greedySweeps, huffman } from './pages2'
import { codeQuestions } from './problems'
import { questions } from './questions'

export default assembleTopic({
  id: 'greedy',
  title: 'Greedy algorithms',
  blurb: 'The greedy choice and how to prove it (exchange arguments, staying ahead), interval scheduling, jump and gas-station problems, Huffman coding and heap greedy, scanning greedy, and when greedy fails.',
  pages: [greedyChoice, exchangeArguments, intervalScheduling, jumpsGas, huffman, greedySweeps, greedyFails, cheatsheet, chapterTest],
  questions,
  codeQuestions,
  algorithms: [...algorithmsIntro, ...algorithms1, ...algorithms2],
})
