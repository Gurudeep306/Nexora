import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  clock: {
    over: swap(s.clock, ['(hour + passed) % 24', 'hour + passed']),
    minus: swap(s.clock, ['(hour + passed) % 24', 'hour + passed - 24']),
  },
  sale: {
    off: swap(s.sale, ['(100 - percent)', 'percent']),
    rupees: swap(s.sale, ['price * (100 - percent) / 100', 'price - percent']),
  },
  speed: {
    hundred: swap(s.speed, ['60.0', '100.0']),
    whole: swap(s.speed, ['minutes / 60.0', 'minutes / 60']),
  },
  'night-train': {
    apart: prog`
#include <stdio.h>

int main(void) {
    // This part reads h1, m1, h2 and m2.
    int h1, m1, h2, m2;
    if (scanf("%d %d %d %d", &h1, &m1, &h2, &m2) != 4) return 1;

    printf("%d %d\n", h2 - h1, m2 - m1);
    return 0;
}
`,
    'day-more': swap(s['night-train'], [' % 1440', '']),
  },
}
export default slips
