import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    rangoli: {
      starter: prog`
console.log("  *");
// the other four lines
`,
      idiom: 'Five short prints are fine. A text between backticks can also run over several lines.',
    },
    'one-line': {
      starter: prog`
console.log("Pune");
console.log(" -> Mumbai");
console.log(" -> Goa");
`,
      idiom: 'Most programs build the whole line first and give it to one `console.log`.',
    },
    'clean-up': {
      starter: prog`
console.log("3. Nagpur");
console.log("test 123");
console.log("1. Mumbai");
console.log("2. Nashik");
`,
      idiom: 'Test lines often use `console.error`, which is kept apart from the real output.',
    },
    program: {
      starter: prog`
console.log("if rain:");
// two more lines
`,
      idiom: 'Single quotes outside save the backslashes: `console.log(\'print("Go")\')`.',
    },
  },
}
export default pack
