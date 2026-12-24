import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  clock: prog`
# This part reads hour and passed.
hour, passed = map(int, input().split())

print((hour + passed) % 24)
`,
  sale: prog`
# This part reads price and percent.
price, percent = map(float, input().split())

print(f"{price * (100 - percent) / 100:.2f}")
`,
  speed: prog`
# This part reads km, hours and minutes.
km, hours, minutes = map(int, input().split())

time = hours + minutes / 60
print(f"{km / time:.1f}")
`,
  'night-train': prog`
# This part reads h1, m1, h2 and m2.
h1, m1, h2, m2 = map(int, input().split())

start = h1 * 60 + m1
end = h2 * 60 + m2
minutes = (end - start) % 1440
print(minutes // 60, minutes % 60)
`,
}
export default solutions
