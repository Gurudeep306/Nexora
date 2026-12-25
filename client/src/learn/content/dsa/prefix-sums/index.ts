import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { balanceRemainder, prefixMap, rangeSum, runningTotals, whatIsAPrefixSum } from './pages1'
import { beyondSums, chapterTest, cheatsheet, differenceArrays, prefix2d } from './pages2'
import { codeQuestions } from './problems'
import { questions } from './questions'

export default assembleTopic({
  id: 'prefix-sums',
  title: 'Prefix sums',
  blurb: 'Running totals, range sums in O(1), prefix sums with a hash map, balances and remainders, difference arrays, 2D prefix sums, and prefix XOR, products and counts.',
  pages: [
    whatIsAPrefixSum,
    runningTotals,
    rangeSum,
    prefixMap,
    balanceRemainder,
    differenceArrays,
    prefix2d,
    beyondSums,
    cheatsheet,
    chapterTest,
  ],
  questions,
  codeQuestions,
  algorithms,
})
