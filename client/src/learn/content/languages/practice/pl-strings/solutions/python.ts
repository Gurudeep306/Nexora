import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  station: prog`
# This part reads the line s.
s = input()

start = s.find("(")
end = s.find(")", start)
if start == -1 or end == -1:
    print("none")
else:
    print(s[start + 1:end])
`,
  surname: prog`
# This part reads the line s.
s = input()

result = []
for name in s.split(","):
    space = name.find(" ")
    if space != -1:
        name = name[space + 1:] + " " + name[:space]
    result.append(name)
print(", ".join(result))
`,
  playlist: prog`
# This part reads the songs.
songs = input().split()

total = 0
for song in songs:
    minutes, seconds = song.split(":")
    total += int(minutes) * 60 + int(seconds)
print(f"{total // 60}:{total % 60:02}")
`,
  lakhs: prog`
# This part reads the number as a text.
digits = input()

parts = []
for i, digit in enumerate(digits):
    left = len(digits) - i
    if i > 0 and left >= 3 and left % 2 == 1:
        parts.append(",")
    parts.append(digit)
print("".join(parts))
`,
}
export default solutions
