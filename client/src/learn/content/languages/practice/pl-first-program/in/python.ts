import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    rangoli: {
      starter: prog`
print("  *")
# the other four lines
`,
      idiom: 'Five short prints are fine. A text of several lines can also stand between `"""` and `"""`.',
    },
    'one-line': {
      starter: prog`
print("Pune")
print(" -> Mumbai")
print(" -> Goa")
`,
      idiom: '`print("Pune", "Mumbai", "Goa", sep=" -> ")` writes the arrows for you.',
    },
    'clean-up': {
      starter: prog`
print("3. Nagpur")
print("test 123")
print("1. Mumbai")
print("2. Nashik")
`,
      idiom: 'A line that is switched off is for a short while. Before the program is shared, it is deleted.',
    },
    program: {
      starter: prog`
print("if rain:")
# two more lines
`,
      idiom: 'Single quotes outside save the backslashes: `print(\'print("Go")\')`.',
    },
  },
}
export default pack
