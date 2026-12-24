import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    'price-tag': {
      starter: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const item = lines[0];

// your code here
`,
      idiom: 'Both at once: `const [item, price] = lines;`.',
    },
    date: {
      starter: prog`
// your code here
`,
      idiom: '`[day, month, year].join("/")` puts a slash between all pieces.',
    },
    plates: {
      starter: prog`
// your code here
`,
      idiom: '`const [dish, order] = lines;` would give both lines a name.',
    },
    tickets: {
      starter: prog`
// your code here
`,
      idiom: '`padStart` belongs to texts, so the number becomes a text first.',
    },
  },
}
export default pack
