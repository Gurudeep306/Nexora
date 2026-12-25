import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  'digits-back': {
    nothing: swap(s['digits-back'], ['\n\tfmt.Println(n % 10)\n\tn = n / 10', '']),
    whole: swap(s['digits-back'], ['\tfmt.Println(n % 10)\n\tn = n / 10\n\tfor n > 0 {\n\t\tfmt.Println(n % 10)', '\tfmt.Println(n)\n\tn = n / 10\n\tfor n > 0 {\n\t\tfmt.Println(n)']),
  },
  rain: {
    'every-day': swap(s.rain, ['\t\tif mm > 0 {\n\t\t\twet++\n\t\t}', '\t\twet++']),
    last: swap(s.rain, ['\t\ttotal += mm', '\t\ttotal = mm']),
  },
  over: {
    minus: swap(s.over, ['\t\t} else {\n\t\t\truns += ball\n\t\t}', '\t\t}\n\t\truns += ball']),
    swapped: swap(s.over, ['\tfmt.Printf("%d/%d\\n", runs, wickets)', '\tfmt.Printf("%d/%d\\n", wickets, runs)']),
  },
  'runner-up': {
    highest: swap(s['runner-up'], ['\t\tif score < highest && (!found || score > second) {', '\t\tif !found || score > second {']),
    'from-zero': swap(s['runner-up'], ['\t\tif score < highest && (!found || score > second) {', '\t\tif score < highest && score > second {']),
    'not-kept': swap(s['runner-up'], ['\thighest := scores[0]\n\tfor _, score := range scores {\n\t\tif score > highest {\n\t\t\thighest = score\n\t\t}\n\t}\n\tsecond := 0\n\tfound := false\n\tfor _, score := range scores {\n\t\tif score < highest && (!found || score > second) {', '\thighest := scores[0]\n\tsecond := 0\n\tfound := false\n\tfor _, score := range scores {\n\t\tif score > highest {\n\t\t\thighest = score\n\t\t} else if score < highest && (!found || score > second) {']),
    places: swap(s['runner-up'], ['\tfound := false', '\tfound := false\n\tskipped := false'], ['\t\tif score < highest && (!found || score > second) {', '\t\tif score == highest && !skipped {\n\t\t\tskipped = true\n\t\t} else if !found || score > second {']),
    'first-below': swap(s['runner-up'], ['\t\tif score < highest && (!found || score > second) {', '\t\tif score < highest && !found {']),
  },
}
export default slips
