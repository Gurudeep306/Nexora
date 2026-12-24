import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  fastest: {
    'no-limit': swap(right.fastest, ['	case <-time.After(ticks(limit)):\n		fmt.Println("too late")\n', '']),
    'only-left': swap(right.fastest, ['	case a := <-server("right", right):\n		fmt.Println(a)\n', '']),
  },
  kitchen: {
    deaf: swap(right.kitchen, ['		select {\n		case <-time.After(ticks(x)):\n			fmt.Println(x)\n		case <-ctx.Done():\n			fmt.Printf("stopped, %d left\\n", len(xs)-i)\n			return\n		}\n', '		time.Sleep(ticks(x))\n		fmt.Println(x)\n'], ['for i, x := range xs', 'for _, x := range xs'], ['	ctx, cancel := ', '	_, cancel := ']),
    'one-less': swap(right.kitchen, ['len(xs)-i)', 'len(xs)-i-1)']),
  },
  accounts: {
    'no-wait': swap(right.accounts, ['	wg.Wait()\n', '']),
    counted: swap(right.accounts, ['			ok := check(n)\n', '			check(n)\n'], ['sums[name] += ok', 'sums[name]++']),
  },
  memo: {
    'every-time': swap(right.memo, ['out[i] = square[x]()', 'out[i] = slow(x)']),
    'one-for-all': swap(right.memo, ['	for _, x := range xs {\n		if square[x] == nil {\n			square[x] = sync.OnceValue(func() int { return slow(x) })\n		}\n	}\n', '	same := sync.OnceValue(func() int { return slow(xs[0]) })\n	for _, x := range xs {\n		square[x] = same\n	}\n']),
  },
}
export default slips
