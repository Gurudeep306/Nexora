import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  joined: {
    over: swap(s.joined, ['malloc((n + m) *', 'calloc(n + m,'], ['fresh[n + i]', 'fresh[i]']),
    turned: swap(s.joined, ['fresh[i]', 'fresh[m + i]'], ['fresh[n + i]', 'fresh[i]']),
  },
  photos: {
    'same-boxes': swap(s.photos, ['        int *photo = malloc(3 * sizeof *photo);\n        for (int i = 0; i < 3; i++) {\n            photo[i] = boxes[i];\n        }\n        photos[days] = photo;', '        photos[days] = boxes;'], ['        printf("%d %d %d\\n", photos[d][0], photos[d][1], photos[d][2]);\n        free(photos[d]);', '        printf("%d %d %d\\n", photos[d][0], photos[d][1], photos[d][2]);']),
    morning: swap(s.photos, ['    while (days < 100 && scanf("%d", &box) == 1) {\n        boxes[box - 1]++;', '    while (days < 100 && scanf("%d", &box) == 1) {'], ['        days++;', '        days++;\n        boxes[box - 1]++;']),
    'today-only': swap(s.photos, ['boxes[i];', 'i == box - 1;']),
  },
  highest: {
    'second-time': swap(s.highest, ['(height >', '(height >=']),
    'never-returns': swap(s.highest, ['        if (strcmp(word, "-") == 0) {\n            height--;\n        } else {', '        if (strcmp(word, "-") != 0) {']),
  },
  named: {
    names: swap(s.named, ['0 && !counted[holds[i]])', '0)']),
    'every-new': swap(s.named, ['    bool counted[101] = {false};\n    for (int i = 0; i < 26; i++) {\n        if (holds[i] != 0 && !counted[holds[i]]) {\n            counted[holds[i]] = true;\n            alive++;\n        }\n    }', '    alive = made;']),
  },
}
export default slips
