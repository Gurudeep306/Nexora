import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  fits: {
    'straight-only': swap(s.fits, ['|| turned;', '&& (turned || !turned);']),
    area: swap(s.fits, ['    bool straight = parcel.width <= box.width && parcel.height <= box.height;\n    bool turned = parcel.height <= box.width && parcel.width <= box.height;\n    return straight || turned;', '    return parcel.width * parcel.height <= box.width * box.height;']),
    smaller: swap(s.fits, ['    bool straight = parcel.width <= box.width && parcel.height <= box.height;\n    bool turned = parcel.height <= box.width && parcel.width <= box.height;', '    bool straight = parcel.width < box.width && parcel.height < box.height;\n    bool turned = parcel.height < box.width && parcel.width < box.height;']),
  },
  compass: {
    'no-circle': swap(s.compass, ['        return (d + 1) % 4;\n    }\n    return (d + 3) % 4;', '        return d == WEST ? WEST : d + 1;\n    }\n    return d == NORTH ? NORTH : d - 1;']),
    'other-way': swap(s.compass, ["== 'R')", "== 'L')"]),
  },
  points: {
    'points-only': swap(s.points, ['t->runs - s->runs;', 's < t ? -1 : 1;']),
    'runs-first': swap(s.points, ['    if (s->points != t->points) {\n        return t->points - s->points;\n    }\n    return t->runs - s->runs;', '    if (s->runs != t->runs) {\n        return t->runs - s->runs;\n    }\n    return t->points - s->points;']),
    'upside-down': swap(s.points, ['        return t->points - s->points;\n    }\n    return t->runs - s->runs;', '        return s->points - t->points;\n    }\n    return s->runs - t->runs;']),
  },
  rooms: {
    'first-big': swap(s.rooms, ['-1 || rooms[i].beds < rooms[best].beds)', '-1)']),
    'still-free': swap(s.rooms, ['            rooms[best].taken = true;', '            struct room given = rooms[best];\n            given.taken = true;']),
    'last-equal': swap(s.rooms, ['rooms[i].beds <', 'rooms[i].beds <=']),
    biggest: swap(s.rooms, ['rooms[i].beds <', 'rooms[i].beds >']),
  },
}
export default slips
