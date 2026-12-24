import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    'on-top': {
      starter: prog`
import sys

# This part reads the new message, and puts the rest into news.txt.
fresh = input()
with open("news.txt", "w") as f:
    f.write(sys.stdin.read())

# your code here
print("new:", fresh)

# This part prints the file, with line numbers.
with open("news.txt") as f:
    for number, line in enumerate(f, start=1):
        print(number, line, end="")
`,
      idiom: 'There is a mode for adding at the end, `"a"`. For the front there is none, in any language.',
    },
    settings: {
      starter: prog`
import sys

# This part reads the name, and puts the rest into settings.txt.
name = input()
with open("settings.txt", "w") as f:
    f.write(sys.stdin.read())

value = "not set"
# your code here
print(value)
`,
      idiom: 'To look up many names, read the file once into a dict. A later line then replaces an older one.',
    },
    unpaid: {
      starter: prog`
# This part puts the words of one input line into a file, one on each line.
def save(path):
    with open(path, "w") as f:
        for word in input().split():
            f.write(word + "\n")


save("class.txt")
save("paid.txt")

# your code here
`,
      idiom: 'Without `strip()` a name still has its newline. The last line may have none, and then two equal names differ.',
    },
    chat: {
      starter: prog`
import sys

# This part puts the input into chat.txt.
with open("chat.txt", "w") as f:
    f.write(sys.stdin.read())

best = "nobody"
most = 0
# your code here
print(best, most)
`,
      idiom: '`for line in f` keeps one line in memory at a time. So the file may be very large.',
    },
  },
}
export default pack
