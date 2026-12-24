import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  clock: {
    over: swap(s.clock, ['(hour + passed) % 24', 'hour + passed']),
    minus: swap(s.clock, ['(hour + passed) % 24', 'hour + passed - 24']),
  },
  sale: {
    off: swap(s.sale, ['(100-percent)', 'percent']),
    rupees: swap(s.sale, ['price*(100-percent)/100', 'price-percent']),
  },
  speed: {
    hundred: swap(s.speed, [')/60', ')/100']),
    whole: swap(s.speed, ['float64(hours) + float64(minutes)/60', 'float64(hours+minutes/60)']),
  },
  'night-train': {
    apart: prog`
package main

import "fmt"

func main() {
	// This part reads h1, m1, h2 and m2.
	var h1, m1, h2, m2 int
	fmt.Scan(&h1, &m1, &h2, &m2)

	fmt.Println(h2-h1, m2-m1)
}
`,
    'day-more': swap(s['night-train'], [' % 1440', '']),
  },
}
export default slips
