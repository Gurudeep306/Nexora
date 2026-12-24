import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  'last-empty': {
    first: swap(s['last-empty'], ['\t\tif count == 0 {', '\t\tif count == 0 && last == 0 {']),
    position: swap(s['last-empty'], ['\t\t\tlast = hour', '\t\t\tlast = hour - 1']),
  },
  cinema: {
    'only-in': swap(s.cinema, ['\tinside--', '\t// nothing yet']),
    turned: swap(s.cinema, ['\tinside++\n}\n\nfunc leave() {\n\tinside--', '\tinside--\n}\n\nfunc leave() {\n\tinside++']),
    own: swap(s.cinema, ['\tinside++\n}\n\nfunc leave() {', '\tinside := 0\n\tinside++\n}\n\nfunc leave() {\n\tinside := 0']),
  },
  'best-week': {
    carried: swap(s['best-week'], ['\tfor week := 0; week < weeks; week++ {\n\t\tsum := 0', '\tsum := 0\n\tfor week := 0; week < weeks; week++ {']),
    'from-zero': swap(s['best-week'], ['\t\t\tbest = week + 1', '\t\t\tbest = week']),
    'no-run': swap(s['best-week'], ['\tmost := -1', '\tmost := 0']),
  },
  bell: {
    press: swap(s.bell, ['\tif now-last < 5 {\n\t\treturn false\n\t}\n\tlast = now\n\treturn true', '\tgap := now - last\n\tlast = now\n\treturn gap >= 5']),
    forgets: swap(s.bell, ['\t}\n\tlast = now', '\t}']),
    first: swap(s.bell, ['var last = -5', 'var last = 0']),
  },
}
export default slips
