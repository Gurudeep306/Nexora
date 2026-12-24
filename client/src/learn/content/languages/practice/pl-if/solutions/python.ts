import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pump: prog`
# This part reads level.
level = int(input())

if level < 20:
    print("pump on")
elif level > 90:
    print("pump off")
else:
    print("wait")
`,
  month: prog`
# This part reads month.
month = int(input())

if month < 1 or month > 12:
    print("no such month")
elif month == 2:
    print("28")
elif month == 4 or month == 6 or month == 9 or month == 11:
    print("30")
else:
    print("31")
`,
  'last-bus': prog`
# This part reads hour and minute.
hour, minute = map(int, input().split())

left = 21 * 60 + 30 - (hour * 60 + minute)
if left > 0:
    print(left)
elif left == 0:
    print("now")
else:
    print("gone")
`,
  'ride-home': prog`
# This part reads km.
km = int(input())

auto_price = 25 * km
taxi = 50
if km > 4:
    taxi += 12 * (km - 4)
if auto_price < taxi:
    print(f"auto {auto_price}")
elif taxi < auto_price:
    print(f"taxi {taxi}")
else:
    print(f"same {taxi}")
`,
}
export default solutions
