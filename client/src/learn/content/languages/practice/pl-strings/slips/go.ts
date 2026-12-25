import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  station: {
    'with-brackets': swap(s.station, ['fmt.Println(inside)', 'fmt.Println("(" + inside + ")")']),
    'first-close': swap(s.station, ['\t_, rest, found := strings.Cut(s, "(")\n\tinside, _, closed := strings.Cut(rest, ")")\n\tif found && closed {\n\t\tfmt.Println(inside)', '\topen, close := strings.Index(s, "("), strings.Index(s, ")")\n\tif open != -1 && close > open {\n\t\tfmt.Println(s[open+1 : close])']),
    'to-the-end': swap(s.station, ['\tinside, _, closed := strings.Cut(rest, ")")\n\tif found && closed {\n\t\tfmt.Println(inside)', '\tif found && strings.Contains(rest, ")") {\n\t\tfmt.Println(rest)']),
  },
  surname: {
    'comma-end': swap(s.surname, ['", "))', '", ") + ", ")']),
    glued: swap(s.surname, ['" " + first', 'first']),
    lost: swap(s.surname, ['\tnames := strings.Split(s, ",")\n\tfor i, name := range names {', '\tnames := []string{}\n\tfor _, name := range strings.Split(s, ",") {'], ['names[i] = last + " " + first', 'names = append(names, last+" "+first)']),
  },
  playlist: {
    'no-zero': swap(s.playlist, ['fmt.Printf("%d:%02d\\n",', 'fmt.Printf("%d:%d\\n",']),
    hundred: swap(s.playlist, ['total :=', 'allMinutes, allSeconds := 0,'], ['\t\ttotal += minutes*60 + seconds\n\t}\n\tfmt.Printf("%d:%02d\\n", total/60, total%60)', '\t\tallMinutes += minutes\n\t\tallSeconds += seconds\n\t}\n\tfmt.Printf("%d:%02d\\n", allMinutes, allSeconds)']),
  },
  lakhs: {
    threes: swap(s.lakhs, ['left >= 3 && left%2 == 1', 'left%3 == 0']),
    twos: swap(s.lakhs, ['left >= 3 && left%2 == 1', 'left%2 == 0']),
    front: swap(s.lakhs, ['i > 0 && left', 'left']),
  },
}
export default slips
