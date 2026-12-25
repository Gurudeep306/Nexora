import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  fits: {
    'straight-only': swap(s.fits, ['    turned = parcel.height <= box.width and parcel.width <= box.height\n    return straight or turned', '    return straight']),
    area: swap(s.fits, ['    straight = parcel.width <= box.width and parcel.height <= box.height\n    turned = parcel.height <= box.width and parcel.width <= box.height\n    return straight or turned', '    return parcel.width * parcel.height <= box.width * box.height']),
    smaller: swap(s.fits, ['    straight = parcel.width <= box.width and parcel.height <= box.height\n    turned = parcel.height <= box.width and parcel.width <= box.height', '    straight = parcel.width < box.width and parcel.height < box.height\n    turned = parcel.height < box.width and parcel.width < box.height']),
  },
  compass: {
    'no-circle': swap(s.compass, ['    steps = 1 if step == "R" else 3\n    return Direction((d.value + steps) % 4)', '    next_value = d.value + (1 if step == "R" else -1)\n    return Direction(max(0, min(next_value, 3)))']),
    'other-way': swap(s.compass, ['== "R"', '== "L"']),
  },
  points: {
    'points-only': swap(s.points, ['(t.points, t.runs),', 't.points,']),
    'runs-first': swap(s.points, ['(t.points, t.runs),', '(t.runs, t.points),']),
    'upside-down': swap(s.points, ['t.runs), reverse=True)', 't.runs))']),
  },
  rooms: {
    'first-big': swap(s.rooms, ['None or room.beds < best.beds:', 'None:']),
    'still-free': swap(s.rooms, ['        best.taken = True', '        given = Room(best.number, best.beds)\n        given.taken = True']),
    'last-equal': swap(s.rooms, ['room.beds <', 'room.beds <=']),
    biggest: swap(s.rooms, ['room.beds <', 'room.beds >']),
  },
}
export default slips
