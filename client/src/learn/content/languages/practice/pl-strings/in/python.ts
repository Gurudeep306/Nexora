import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    station: {
      starter: prog`
# This part reads the line s.
s = input()

print(s)  # your code here
`,
      idiom: 'Without the test, `s[start + 1:-1]` gives no error, only a wrong piece: -1 counts from the end.',
    },
    surname: {
      starter: prog`
# This part reads the line s.
s = input()

print(s)  # your code here
`,
      idiom: '`" ".join(reversed(name.split()))` turns a name around, and leaves a single one as it is.',
    },
    playlist: {
      starter: prog`
# This part reads the songs.
songs = input().split()

print(songs[0])  # your code here
`,
      idiom: '`:02` in an f-string means: two digits, filled up with a 0. `divmod(total, 60)` gives both parts at once.',
    },
    lakhs: {
      starter: prog`
# This part reads the number as a text.
digits = input()

print(digits)  # your code here
`,
      idiom: 'For groups of three there is `f"{n:,}"`. The Indian way you have to write yourself.',
    },
  },
}
export default pack
