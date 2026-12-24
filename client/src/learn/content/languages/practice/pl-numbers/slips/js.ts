import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/js'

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
    hundred: swap(s.speed, ['/ 60', '/ 100']),
    whole: swap(s.speed, [' + minutes / 60', '']),
  },
  'night-train': {
    apart: prog`
// This part reads h1, m1, h2 and m2.
const [h1, m1, h2, m2] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(h2 - h1, m2 - m1);
`,
    'day-more': swap(s['night-train'], [' % 1440', '']),
  },
}
export default slips
