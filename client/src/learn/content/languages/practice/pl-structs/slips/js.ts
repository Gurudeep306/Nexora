import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  fits: {
    'straight-only': swap(s.fits, ['  const turned = parcel.height <= box.width && parcel.width <= box.height;\n  return straight || turned;', '  return straight;']),
    area: swap(s.fits, ['  const straight = parcel.width <= box.width && parcel.height <= box.height;\n  const turned = parcel.height <= box.width && parcel.width <= box.height;\n  return straight || turned;', '  return parcel.width * parcel.height <= box.width * box.height;']),
    smaller: swap(s.fits, ['  const straight = parcel.width <= box.width && parcel.height <= box.height;\n  const turned = parcel.height <= box.width && parcel.width <= box.height;', '  const straight = parcel.width < box.width && parcel.height < box.height;\n  const turned = parcel.height < box.width && parcel.width < box.height;']),
  },
  compass: {
    'no-circle': swap(s.compass, ['  const steps = step === "R" ? 1 : 3;\n  return circle[(circle.indexOf(d) + steps) % 4];', '  const next = circle.indexOf(d) + (step === "R" ? 1 : -1);\n  return circle[Math.max(0, Math.min(next, 3))];']),
    'other-way': swap(s.compass, ['=== "R"', '=== "L"']),
  },
  points: {
    'points-only': swap(s.points, ['  if (a.points !== b.points) {\n    return b.points - a.points;\n  }\n  return b.runs - a.runs;', '  return b.points - a.points;']),
    'runs-first': swap(s.points, ['(a.points !== b.points)', '(a.runs === b.runs)']),
    'upside-down': swap(s.points, ['    return b.points - a.points;\n  }\n  return b.runs - a.runs;', '    return a.points - b.points;\n  }\n  return a.runs - b.runs;']),
  },
  rooms: {
    'first-big': swap(s.rooms, ['null || room.beds < best.beds)', 'null)']),
    'still-free': swap(s.rooms, ['    best.taken = true;', '    const given = { ...best };\n    given.taken = true;']),
    'last-equal': swap(s.rooms, ['room.beds <', 'room.beds <=']),
    biggest: swap(s.rooms, ['room.beds <', 'room.beds >']),
  },
}
export default slips
