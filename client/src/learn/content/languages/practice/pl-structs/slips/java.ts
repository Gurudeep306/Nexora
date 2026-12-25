import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  fits: {
    'straight-only': swap(s.fits, ['        boolean turned = parcel.height() <= box.width() && parcel.width() <= box.height();\n        return straight || turned;', '        return straight;']),
    area: swap(s.fits, ['        boolean straight = parcel.width() <= box.width() && parcel.height() <= box.height();\n        boolean turned = parcel.height() <= box.width() && parcel.width() <= box.height();\n        return straight || turned;', '        return parcel.width() * parcel.height() <= box.width() * box.height();']),
    smaller: swap(s.fits, ['        boolean straight = parcel.width() <= box.width() && parcel.height() <= box.height();\n        boolean turned = parcel.height() <= box.width() && parcel.width() <= box.height();', '        boolean straight = parcel.width() < box.width() && parcel.height() < box.height();\n        boolean turned = parcel.height() < box.width() && parcel.width() < box.height();']),
  },
  compass: {
    'no-circle': swap(s.compass, ["        int steps = step == 'R' ? 1 : 3;\n        return Direction.values()[(d.ordinal() + steps) % 4];", "        int next = d.ordinal() + (step == 'R' ? 1 : -1);\n        return Direction.values()[Math.max(0, Math.min(next, 3))];"]),
    'other-way': swap(s.compass, ["== 'R'", "== 'L'"]),
  },
  points: {
    'points-only': swap(s.points, ['            if (a.points() != b.points()) {\n                return b.points() - a.points();\n            }\n            return b.runs() - a.runs();', '            return b.points() - a.points();']),
    'runs-first': swap(s.points, ['(a.points() != b.points())', '(a.runs() == b.runs())']),
    'upside-down': swap(s.points, ['                return b.points() - a.points();\n            }\n            return b.runs() - a.runs();', '                return a.points() - b.points();\n            }\n            return a.runs() - b.runs();']),
  },
  rooms: {
    'first-big': swap(s.rooms, ['null || room.beds < best.beds)', 'null)']),
    'still-free': swap(s.rooms, ['                best.taken = true;', '                Room given = new Room(best.number, best.beds);\n                given.taken = true;']),
    'last-equal': swap(s.rooms, ['room.beds <', 'room.beds <=']),
    biggest: swap(s.rooms, ['room.beds <', 'room.beds >']),
  },
}
export default slips
