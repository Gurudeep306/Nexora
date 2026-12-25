import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  inside: {
    ever: swap(s.inside, ['    if name in inside:\n        inside.remove(name)\n    else:\n        inside.add(name)', '    inside.add(name)']),
    'gone-for-good': swap(s.inside, ['inside = set()', 'inside = set()\ngone = set()'], ['    else:', '        gone.add(name)\n    elif name not in gone:']),
  },
  socks: {
    half: swap(s.socks, ['count = {}\nfor sock in socks:\n    count[sock] = count.get(sock, 0) + 1\npairs = 0\nfor n in count.values():\n    pairs += n // 2', 'pairs = len(socks) // 2']),
    colours: swap(s.socks, ['    pairs += n // 2', '    if n >= 2:\n        pairs += 1']),
  },
  letters: {
    'last-one': swap(s.letters, ['    if letter not in groups:\n        groups[letter] = []\n    groups[letter].append(name)', '    groups[letter] = [name]']),
    'as-they-came': swap(s.letters, ['sorted(groups):', 'groups:']),
  },
  tickets: {
    'top-ticket': swap(s.tickets, ['reached = set(next_city.values())\ncity = ""\nfor start in next_city:\n    if start not in reached:\n        city = start', 'city = words[0]']),
    'one-short': swap(s.tickets, ['print(city)\nwhile city in next_city:\n    city = next_city[city]\n    print(city)', 'while city in next_city:\n    print(city)\n    city = next_city[city]']),
    pile: swap(s.tickets, ['reached = set(next_city.values())\ncity = ""\nfor start in next_city:\n    if start not in reached:\n        city = start\nprint(city)\nwhile city in next_city:\n    city = next_city[city]\n    print(city)', 'for start, end in next_city.items():\n    print(start)\n    if end not in next_city:\n        print(end)']),
  },
}
export default slips
