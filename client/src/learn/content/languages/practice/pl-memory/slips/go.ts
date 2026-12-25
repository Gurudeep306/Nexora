import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  joined: {
    over: swap(s.joined, ['fresh[len(a)+i]', 'fresh[i]']),
    turned: swap(s.joined, ['fresh[i]', 'fresh[len(b)+i]'], ['fresh[len(a)+i]', 'fresh[i]']),
  },
  photos: {
    'same-boxes': swap(s.photos, ['\t\tphoto := make([]int, 3)\n\t\tcopy(photo, boxes)\n\t\tphotos = append(photos, photo)', '\t\tphotos = append(photos, boxes)']),
    morning: swap(s.photos, ['\t\t}\n\t\tboxes[box-1]++', '\t\t}'], ['\t\tphotos = append(photos, photo)', '\t\tphotos = append(photos, photo)\n\t\tboxes[box-1]++']),
    'today-only': swap(s.photos, ['\t\t}', '\t\t}\n\t\tclear(boxes)']),
  },
  highest: {
    'second-time': swap(s.highest, ['len(stack) >', 'len(stack) >=']),
    'never-returns': swap(s.highest, ['\t\tif word == "-" {\n\t\t\tstack = stack[:len(stack)-1]\n\t\t} else {', '\t\tif word != "-" {']),
  },
  named: {
    names: swap(s.named, ['map[int]bool{}', '0'], ['alive[block] = true', 'alive++'], ['fmt.Println(len(alive))', 'fmt.Println(alive)']),
    'every-new': swap(s.named, ['\talive := map[int]bool{}\n\tfor _, block := range holds {\n\t\tif block != 0 {\n\t\t\talive[block] = true\n\t\t}\n\t}\n\tfmt.Println(len(alive))', '\tfmt.Println(made)']),
  },
}
export default slips
