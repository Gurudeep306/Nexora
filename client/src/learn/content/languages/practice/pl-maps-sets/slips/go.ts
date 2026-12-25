import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  inside: {
    ever: swap(s.inside, ['\t\tif inside[name] {\n\t\t\tdelete(inside, name)\n\t\t} else {\n\t\t\tinside[name] = true\n\t\t}', '\t\tinside[name] = true']),
    'gone-for-good': swap(s.inside, ['\tinside := map[string]bool{}', '\tinside := map[string]bool{}\n\tgone := map[string]bool{}'], ['\t\t} else {', '\t\t\tgone[name] = true\n\t\t} else if !gone[name] {']),
  },
  socks: {
    half: swap(s.socks, ['\tcount := map[string]int{}\n\tfor _, sock := range socks {\n\t\tcount[sock]++\n\t}\n\tpairs := 0\n\tfor _, n := range count {\n\t\tpairs += n / 2\n\t}', '\tpairs := len(socks) / 2']),
    colours: swap(s.socks, ['\t\tpairs += n / 2', '\t\tif n >= 2 {\n\t\t\tpairs++\n\t\t}']),
  },
  letters: {
    'last-one': swap(s.letters, ['append(groups[name[0]], name)', '[]string{name}']),
    'as-they-came': swap(s.letters, ['\tfor _, name := range names {', '\torder := []byte{}\n\tfor _, name := range names {\n\t\tif len(groups[name[0]]) == 0 {\n\t\t\torder = append(order, name[0])\n\t\t}'], ['\tfor letter := byte(\'a\'); letter <= \'z\'; letter++ {\n\t\tif len(groups[letter]) > 0 {\n\t\t\tfmt.Println(string(letter), strings.Join(groups[letter], " "))\n\t\t}', '\tfor _, letter := range order {\n\t\tfmt.Println(string(letter), strings.Join(groups[letter], " "))']),
  },
  tickets: {
    'top-ticket': swap(s.tickets, ['\treached := map[string]bool{}\n\tfor _, to := range next {\n\t\treached[to] = true\n\t}\n\tcity := ""\n\tfor _, from := range cities {\n\t\tif !reached[from] {\n\t\t\tcity = from\n\t\t}\n\t}', '\tcity := cities[0]']),
    'one-short': swap(s.tickets, ['for city', 'for next[city]']),
    pile: swap(s.tickets, ['\treached := map[string]bool{}\n\tfor _, to := range next {\n\t\treached[to] = true\n\t}\n\tcity := ""\n\tfor _, from := range cities {\n\t\tif !reached[from] {\n\t\t\tcity = from\n\t\t}\n\t}\n\tfor city != "" {\n\t\tfmt.Println(city)\n\t\tcity = next[city]', '\tfor _, from := range cities {\n\t\tfmt.Println(from)\n\t\tif to := next[from]; next[to] == "" {\n\t\t\tfmt.Println(to)\n\t\t}']),
  },
}
export default slips
