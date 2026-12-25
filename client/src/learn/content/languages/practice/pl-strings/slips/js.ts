import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  station: {
    'with-brackets': swap(s.station, ['console.log(s.slice(open + 1, close));', 'console.log(s.slice(open, close + 1));']),
    'first-close': swap(s.station, ['const close = s.indexOf(")", open);\nif (open === -1 || close === -1) {', 'const close = s.indexOf(")");\nif (open === -1 || close === -1 || close < open) {']),
    'to-the-end': swap(s.station, ['1, close));', '1));']),
  },
  surname: {
    'comma-end': swap(s.surname, ['console.log(result.join(", "));', 'console.log(result.join(", ") + ", ");']),
    glued: swap(s.surname, ['1) + " " +', '1)+']),
    lost: swap(s.surname, ['  if (space === -1) {\n    result.push(name);\n  } else {', '  if (space !== -1) {']),
  },
  playlist: {
    'no-zero': swap(s.playlist, ['String(total % 60).padStart(2, "0");', 'total % 60;']),
    hundred: swap(s.playlist, ['let total = 0;', 'let allMinutes = 0;\nlet allSeconds = 0;'], ['  total += minutes * 60 + seconds;\n}\nconst rest = String(total % 60).padStart(2, "0");\nconsole.log(Math.floor(total / 60) + ":" + rest);', '  allMinutes += minutes;\n  allSeconds += seconds;\n}\nconst rest = String(allSeconds).padStart(2, "0");\nconsole.log(allMinutes + ":" + rest);']),
  },
  lakhs: {
    threes: swap(s.lakhs, ['>= 3 && left % 2 === 1)', '% 3 === 0)']),
    twos: swap(s.lakhs, ['>= 3 && left % 2 === 1)', '% 2 === 0)']),
    front: swap(s.lakhs, ['(i > 0 && left', '(left']),
  },
}
export default slips
