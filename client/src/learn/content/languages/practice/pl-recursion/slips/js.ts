import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/js'

/** Each note that fits is taken, in the order they come. */
const rush = prog`
function canPay(notes, i, price) {
  if (price === 0) {
    return true;
  }
  if (i === notes.length) {
    return false;
  }
  if (notes[i] <= price) {
    return canPay(notes, i + 1, price - notes[i]);
  }
  return canPay(notes, i + 1, price);
}

// This part reads price and notes.
const [price, ...notes] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const paid = canPay(notes, 0, price);
console.log(paid ? "yes" : "no");
`

const slips: PackSlips = {
  rounds: {
    'one-more': swap(s.rounds, ['    return 0;', '    return 1;']),
    'odd-one': swap(s.rounds, ['  return 1 + rounds(Math.floor((n + 1) / 2));', '  return 1 + rounds(Math.floor(n / 2));']),
  },
  brackets: {
    'open-only': swap(s.brackets, ['  draw(n - 1);\n  process.stdout.write(")");', '  draw(n - 1);']),
    'side-by-side': swap(s.brackets, ['  draw(n - 1);\n  process.stdout.write(")");', '  process.stdout.write(")");\n  draw(n - 1);']),
  },
  mirror: {
    'ends-only': swap(s.mirror, [' && same(word.slice(1, -1))', '']),
    turned: swap(s.mirror, ['"yes" : "no"', '"no" : "yes"']),
  },
  'exact-change': {
    rush,
    enough: swap(s['exact-change'], ['  if (price === 0) {\n    return true;\n  }\n  if (i === notes.length || price < 0) {', '  if (price <= 0) {\n    return true;\n  }\n  if (i === notes.length) {']),
    'small-first': swap(rush, ['const paid = canPay(notes, 0, price);', 'notes.sort((a, b) => a - b);\nconst paid = canPay(notes, 0, price);']),
    neighbours: swap(s['exact-change'], ['  if (price === 0) {\n    return true;\n  }\n  if (i === notes.length || price < 0) {\n    return false;\n  }\n  return canPay(notes, i + 1, price - notes[i]) || canPay(notes, i + 1, price);', '  for (let from = i; from < notes.length; from++) {\n    let sum = 0;\n    for (let k = from; k < notes.length; k++) {\n      sum += notes[k];\n      if (sum === price) {\n        return true;\n      }\n    }\n  }\n  return false;']),
  },
}
export default slips
