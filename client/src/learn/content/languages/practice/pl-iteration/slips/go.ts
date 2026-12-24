import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  better: {
    'losses-too': swap(s.better, ['\t\t\tgained += mark - old[i]\n\t\t}', '\t\t}\n\t\tgained += mark - old[i]']),
    'same-too': swap(s.better, ['mark >', 'mark >=']),
  },
  bicycle: {
    'more-than': swap(s.bicycle, ['saved >=', 'saved >']),
    'last-day': swap(s.bicycle, ['for i,', 'for _,'], ['\t\t\tday = i + 1\n\t\t\tbreak', '\t\t\tday = len(money)']),
    'one-day': swap(s.bicycle, ['saved +=', 'saved =']),
  },
  'short-name': {
    'every-word': swap(s['short-name'], ["\t\tif word[0] >= 'A' && word[0] <= 'Z' {\n\t\t\tresult += word[:1]\n\t\t}", '\t\tresult += word[:1]']),
    spaced: swap(s['short-name'], ['word[:1]', 'word[:1] + " "']),
    'all-capitals': swap(s['short-name'], ['	for _, word := range strings.Fields(name) {\n		if word[0] >= \'A\' && word[0] <= \'Z\' {\n			result += word[:1]\n		}', '	for _, letter := range strings.ReplaceAll(name, " ", "") {\n		if letter >= \'A\' && letter <= \'Z\' {\n			result += string(letter)\n		}']),
  },
  'empty-shop': {
    'one-before': swap(s['empty-shop'], ['max(latest, v.out)', 'v.out']),
    'as-written': swap(s['empty-shop'], ['import (\n\t"fmt"\n\t"slices"\n)', 'import "fmt"'], ['\n\tslices.SortFunc(visits, func(a, b visit) int { return a.in - b.in })', '']),
    'below-zero': swap(s['empty-shop'], ['\tfor _, v := range visits {\n\t\tif v.in > latest {\n\t\t\tempty += v.in - latest\n\t\t}', '\tfor _, v := range visits[1:] {\n\t\tempty += v.in - latest']),
  },
}
export default slips
