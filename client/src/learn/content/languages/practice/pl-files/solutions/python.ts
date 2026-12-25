import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'on-top': prog`
import sys

# This part reads the new message, and puts the rest into news.txt.
fresh = input()
with open("news.txt", "w") as f:
    f.write(sys.stdin.read())

with open("news.txt") as f:
    old = f.read()
with open("news.txt", "w") as f:
    f.write(fresh + "\n")
    f.write(old)

# This part prints the file, with line numbers.
with open("news.txt") as f:
    for number, line in enumerate(f, start=1):
        print(number, line, end="")
`,
  settings: prog`
import sys

# This part reads the name, and puts the rest into settings.txt.
name = input()
with open("settings.txt", "w") as f:
    f.write(sys.stdin.read())

value = "not set"
with open("settings.txt") as f:
    for line in f:
        if line.startswith(name + "="):
            value = line.strip().removeprefix(name + "=")
print(value)
`,
  unpaid: prog`
# This part puts the words of one input line into a file, one on each line.
def save(path):
    with open(path, "w") as f:
        for word in input().split():
            f.write(word + "\n")


save("class.txt")
save("paid.txt")

with open("paid.txt") as f:
    paid = {line.strip() for line in f}

missing = 0
with open("class.txt") as f:
    for line in f:
        name = line.strip()
        if name not in paid:
            print(name)
            missing += 1
if missing == 0:
    print("all paid")
`,
  chat: prog`
import sys

# This part puts the input into chat.txt.
with open("chat.txt", "w") as f:
    f.write(sys.stdin.read())

best = "nobody"
most = 0
name = ""
count = 0
with open("chat.txt") as f:
    for line in f:
        if ": " in line:
            name = line.split(": ")[0]
            count = 0
        count += 1
        if count > most:
            most = count
            best = name
print(best, most)
`,
}
export default solutions
