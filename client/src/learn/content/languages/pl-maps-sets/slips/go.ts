import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('\t\tbook[name] = number\n', '\t\tif _, ok := book[name]; !ok {\n\t\t\tbook[name] = number\n\t\t}\n'),
    'prints-key': right['phone-book'].replace('if number, ok', 'if _, ok').replace('Println(number)', 'Println(name)'),
    'says-zero': swap(right['phone-book'], ['\tif number, ok := book[name]; ok {\n\t\tfmt.Println(number)\n\t} else {\n\t\tfmt.Println("none")\n\t}', '\tfmt.Println(book[name])']),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('seen := map[int]bool{}', 'last := -1').replace('!seen[x]', 'x != last').replace('seen[x] = true', 'last = x'),
    sorted: right['no-repeats'].replace('\t\tif !seen[x] {\n\t\t\tfmt.Println(x)\n\t\t\tseen[x] = true\n\t\t}\n\t}', '\t\tseen[x] = true\n\t}\n\tfor k := range 100 {\n\t\tif seen[k] {\n\t\t\tfmt.Println(k)\n\t\t}\n\t}'),
    'only-single': swap(right['no-repeats'], ['\tseen := map[int]bool{}\n', '\tcount := map[int]int{}\n\txs := []int{}\n'], ['\t\tif !seen[x] {\n\t\t\tfmt.Println(x)\n\t\t\tseen[x] = true\n\t\t}\n\t}', '\t\tcount[x]++\n\t\txs = append(xs, x)\n\t}\n\tfor _, x := range xs {\n\t\tif count[x] == 1 {\n\t\t\tfmt.Println(x)\n\t\t}\n\t}']),
    'only-repeats': swap(right['no-repeats'], ['\t\tif !seen[x] {\n\t\t\tfmt.Println(x)\n\t\t\tseen[x] = true\n\t\t}', '\t\tif seen[x] {\n\t\t\tfmt.Println(x)\n\t\t}\n\t\tseen[x] = true']),
  },
  anagram: {
    'only-looks': right.anagram.replace('count[c]--', 'count[c] = 0'),
    'one-way': right.anagram.replace('n != 0', 'n > 0'),
    'letters-and-length': swap(right.anagram, ['import "fmt"\n', 'import (\n\t"fmt"\n\t"strings"\n)\n'], ['\tcount := map[rune]int{}\n\tfor _, c := range a {\n\t\tcount[c]++\n\t}\n\tfor _, c := range b {\n\t\tcount[c]--\n\t}\n\tanswer := "yes"\n\tfor _, n := range count {\n\t\tif n != 0 {\n\t\t\tanswer = "no"\n\t\t}\n\t}', '\tanswer := "yes"\n\tif len(a) != len(b) {\n\t\tanswer = "no"\n\t}\n\tfor _, c := range a {\n\t\tif !strings.ContainsRune(b, c) {\n\t\t\tanswer = "no"\n\t\t}\n\t}\n\tfor _, c := range b {\n\t\tif !strings.ContainsRune(a, c) {\n\t\t\tanswer = "no"\n\t\t}\n\t}']),
  },
  'word-count': {
    'as-they-came': right['word-count'].replace('slices.Sort(words)', 'words = slices.Clip(words)'),
    'words-only': right['word-count'].replace('Println(w, count[w])', 'Println(w)'),
    'one-short': right['word-count'].replace('Println(w, count[w])', 'Println(w, count[w]-1)'),
    'as-often': swap(right['word-count'], ['\t\tif count[w] == 0 {\n\t\t\twords = append(words, w)\n\t\t}', '\t\twords = append(words, w)']),
  },
  walk: {
    'no-start': right.walk.replace('{at: true}', '{}'),
    'counts-moves': right.walk.replace('len(seen)', 'len(moves)+1'),
    'moves-only': swap(right.walk, ['Println(len(seen))', 'Println(len(moves))']),
    'sum-as-key': swap(right.walk, ['map[[2]int]bool{at: true}', 'map[int]bool{0: true}'], ['seen[at] = true', 'seen[at[0]+at[1]] = true']),
    glued: swap(right.walk, ['map[[2]int]bool{at: true}', 'map[string]bool{"00": true}'], ['seen[at] = true', 'seen[fmt.Sprintf("%d%d", at[0], at[1])] = true']),
  },
}
export default slips
