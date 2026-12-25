import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  'on-top': {
    below: swap(s['on-top'], ['[]byte(fresh+string(old)),', '[]byte(string(old)+fresh),']),
    'old-gone': swap(s['on-top'], ['\told, err := os.ReadFile("news.txt")', '\terr := os.WriteFile("news.txt", nil, 0o644)\n\told := ""']),
  },
  settings: {
    'first-one': swap(s.settings, ['\t\t\tvalue = after', '\t\t\tvalue = after\n\t\t\tbreak']),
    inside: swap(s.settings, ['after, found := strings.CutPrefix(sc.Text(),', '_, after, found := strings.Cut(sc.Text(),']),
    'whole-line': swap(s.settings, ['\t\tafter, found := strings.CutPrefix(sc.Text(), name+"=")\n\t\tif found {\n\t\t\tvalue = after', '\t\tif strings.HasPrefix(sc.Text(), name+"=") {\n\t\t\tvalue = sc.Text()']),
  },
  unpaid: {
    'turned-round': swap(s.unpaid, ['!paid[name]', 'paid[name]']),
    'same-line': swap(s.unpaid, ['\tpaid := map[string]bool{}\n\tfor _, name := range readLines("paid.txt") {\n\t\tpaid[name] = true\n\t}', '\tpaid := readLines("paid.txt")'], ['\tfor _, name := range readLines("class.txt") {\n\t\tif !paid[name] {', '\tfor i, name := range readLines("class.txt") {\n\t\tif i >= len(paid) || paid[i] != name {']),
    'part-of-name': swap(s.unpaid, ['	paid := map[string]bool{}\n	for _, name := range readLines("paid.txt") {\n		paid[name] = true\n	}', '	paid := strings.Join(readLines("paid.txt"), "\\n")'], ['!paid[name]', '!strings.Contains(paid, name)']),
  },
  chat: {
    'last-lost': swap(s.chat, ['\t\tif found {', '\t\tif found {\n\t\t\tif count > most {\n\t\t\t\tmost = count\n\t\t\t\tbest = name\n\t\t\t}'], ['\t\tcount++\n\t\tif count > most {\n\t\t\tmost = count\n\t\t\tbest = name\n\t\t}', '\t\tcount++']),
    'last-tie': swap(s.chat, ['count >', 'count >=']),
    'no-restart': swap(s.chat, ['\t\t\tname = before\n\t\t\tcount = 0', '\t\t\tname = before']),
    'any-colon': swap(s.chat, ['strings.Cut(sc.Text(), ": ")', 'strings.Cut(sc.Text(), ":")']),
  },
}
export default slips
