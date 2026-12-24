import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  'clock-on': {
    untouched: swap(s['clock-on'], ['\t*minute += passed\n\tif *minute >= 60 {\n\t\t*minute -= 60\n\t\t*hour = (*hour + 1) % 24', '\th, m := *hour, *minute+passed\n\tif m >= 60 {\n\t\tm -= 60\n\t\th = (h + 1) % 24']),
    seventy: swap(s['clock-on'], ['\t*minute += passed\n\tif *minute >= 60 {\n\t\t*minute -= 60\n\t\t*hour = (*hour + 1) % 24\n\t}', '\t*minute += passed']),
    sixty: swap(s['clock-on'], ['\tif *minute >= 60 {', '\tif *minute > 60 {']),
  },
  'back-of-queue': {
    lost: swap(s['back-of-queue'], ['\tfirst := queue[0]\n\tfor i := 1; i < len(queue); i++ {\n\t\tqueue[i-1] = queue[i]\n\t}\n\tlast := len(queue) - 1\n\tqueue[last] = first', '\tfor i := 1; i < len(queue); i++ {\n\t\tqueue[i-1] = queue[i]\n\t}\n\tlast := len(queue) - 1\n\tqueue[last] = queue[0]']),
    same: prog`
package main

import "fmt"

func nextTurn(queue []int) {
	// nothing reaches the list
}

func main() {
	// This part reads queue.
	queue := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		queue = append(queue, x)
	}

	for _, x := range queue {
		fmt.Print(x, " ")
	}
	fmt.Println()
}
`,
  },
  pour: {
    spill: swap(s.pour, ['\tamount := min(*from, room-*to)', '\tamount := *from']),
    magic: swap(s.pour, ['\tamount := min(*from, room-*to)\n\t*from -= amount', '\tamount := min(*from, room-*to)']),
  },
  'in-place': {
    spoiled: swap(s['in-place'], ['slices.Clone(row)', 'row']),
    movers: swap(s['in-place'], ['own[i] == row[i]', 'own[i] != row[i]']),
  },
}
export default slips
