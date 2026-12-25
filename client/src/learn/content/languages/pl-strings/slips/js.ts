import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('w, at + 1', 'w, at + w.length'),
    'first-only': right['every-start'].replace('while (at', 'if (at'),
    'none-each': swap(right['every-start'], ['let at = text.indexOf(w);\nif (at === -1) {\n  console.log("none");\n}\nwhile (at !== -1) {\n  console.log(at);\n  at = text.indexOf(w, at + 1);\n}', 'for (let i = 0; i < text.length; i++) {\n  if (text.startsWith(w, i)) console.log(i);\n  else console.log("none");\n}']),
    'no-none': swap(right['every-start'], ['if (at === -1) {\n  console.log("none");\n}\n', '']),
    'from-one': swap(right['every-start'], ['console.log(at)', 'console.log(at + 1)']),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('slice(at + 1)', 'slice(0, at)'),
    'whole-line': right['after-at'].replace('at === -1', 'false'),
    'at-zero': swap(right['after-at'], ['at === -1', 'at <= 0']),
    'last-at': swap(right['after-at'], ['indexOf', 'lastIndexOf']),
    between: swap(right['after-at'], ['s.slice(at + 1)', 's.split("@")[1]']),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('  total += Number', '  if (field === "") break;\n  total += Number'),
    'first-field': right['sum-fields'].replace('// Number("") is 0', '\n  break;'),
    'minus-lost': swap(right['sum-fields'], ['  total += Number(field);    // Number("") is 0', '  if (/^\\d+$/.test(field)) total += Number(field);']),
    joins: swap(right['sum-fields'], ['let total = 0', 'let total = ""'], ['Number(field);    // Number("") is 0', 'field;']),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i === 0 || s[i] !== s[i - 1]', '!parts.includes(s[i])'),
    'starts-late': right.squeeze.replace('i === 0 ||', 'i > 0 &&'),
  },
  double: {
    'takes-the-start': right.double.replace('Number(s)', 'parseInt(s, 10)'),
    'text-twice': right.double.replace('n * 2', 's + s'),
    'no-minus': right.double.replace('s === ""', 's === "" || s[0] === "-"'),
    'as-it-was': swap(right.double, ['n * 2', 'n']),
    'only-digits': swap(right.double, ['const n = Number(s);\nif (s === "" ||', 'const digits = s.replace(/\\D/g, "");\nconst n = Number(digits);\nif (digits === "" ||']),
    'keeps-half': swap(right.double, ['!Number.isInteger(n)', 'Number.isNaN(n)']),
  },
}
export default slips
