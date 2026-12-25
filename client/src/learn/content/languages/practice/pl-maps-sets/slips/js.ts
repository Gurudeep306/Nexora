import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  inside: {
    ever: swap(s.inside, ['  if (inside.has(name)) {\n    inside.delete(name);\n  } else {\n    inside.add(name);\n  }', '  inside.add(name);']),
    'gone-for-good': swap(s.inside, ['const inside = new Set();', 'const inside = new Set();\nconst gone = new Set();'], ['  } else {', '    gone.add(name);\n  } else if (!gone.has(name)) {']),
  },
  socks: {
    half: swap(s.socks, ['const count = new Map();\nfor (const sock of socks) {\n  count.set(sock, (count.get(sock) ?? 0) + 1);\n}\nlet pairs = 0;\nfor (const n of count.values()) {\n  pairs += Math.floor(n / 2);\n}', 'const pairs = Math.floor(socks.length / 2);']),
    colours: swap(s.socks, ['pairs += Math.floor(n / 2);', 'if (n >= 2) pairs++;']),
  },
  letters: {
    'last-one': swap(s.letters, ['  if (!groups.has(name[0])) {\n    groups.set(name[0], []);\n  }\n  groups.get(name[0]).push(name);', '  groups.set(name[0], [name]);']),
    'as-they-came': swap(s.letters, ['[...groups.keys()].sort())', 'groups.keys())']),
  },
  tickets: {
    'top-ticket': swap(s.tickets, ['const reached = new Set(next.values());\nlet city = "";\nfor (const from of next.keys()) {\n  if (!reached.has(from)) {\n    city = from;\n  }\n}', 'let city = words[0];']),
    'one-short': swap(s.tickets, ['console.log(city);\nwhile (next.has(city)) {\n  city = next.get(city);\n  console.log(city);', 'while (next.has(city)) {\n  console.log(city);\n  city = next.get(city);']),
    pile: swap(s.tickets, ['const reached = new Set(next.values());\nlet city = "";\nfor (const from of next.keys()) {\n  if (!reached.has(from)) {\n    city = from;\n  }\n}\nconsole.log(city);\nwhile (next.has(city)) {\n  city = next.get(city);\n  console.log(city);', 'for (const [from, to] of next) {\n  console.log(from);\n  if (!next.has(to)) console.log(to);']),
  },
}
export default slips
