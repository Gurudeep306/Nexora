import type { PackSlips } from '../../pack'
import right from '../solutions/go'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('\t\tbook[name] = number\n', '\t\tif _, ok := book[name]; !ok {\n\t\t\tbook[name] = number\n\t\t}\n'),
    'prints-key': right['phone-book'].replace('if number, ok', 'if _, ok').replace('Println(number)', 'Println(name)'),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('seen := map[int]bool{}', 'last := -1').replace('!seen[x]', 'x != last').replace('seen[x] = true', 'last = x'),
    sorted: right['no-repeats'].replace('\t\tif !seen[x] {\n\t\t\tfmt.Println(x)\n\t\t\tseen[x] = true\n\t\t}\n\t}', '\t\tseen[x] = true\n\t}\n\tfor k := range 100 {\n\t\tif seen[k] {\n\t\t\tfmt.Println(k)\n\t\t}\n\t}'),
  },
  anagram: {
    'only-looks': right.anagram.replace('count[c]--', 'count[c] = 0'),
    'one-way': right.anagram.replace('n != 0', 'n > 0'),
  },
  'word-count': {
    'as-they-came': right['word-count'].replace('slices.Sort(words)', 'words = slices.Clip(words)'),
    'words-only': right['word-count'].replace('Println(w, count[w])', 'Println(w)'),
    'one-short': right['word-count'].replace('Println(w, count[w])', 'Println(w, count[w]-1)'),
  },
  walk: {
    'no-start': right.walk.replace('{at: true}', '{}'),
    'counts-moves': right.walk.replace('len(seen)', 'len(moves)+1'),
  },
}
export default slips
