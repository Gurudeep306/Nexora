import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

const slips: PackSlips = {
  share: {
    raw: swap(right.share, ['((hour + shift) % 24 + 24) % 24', 'hour + shift']),
    whole: swap(right.share, ['(double)a / b', '(double)(a / b)']),
    minus: swap(right.share, ['((hour + shift) % 24 + 24) % 24', '(hour + shift) % 24']),
  },
  marks: {
    average: swap(right.marks, ['(ranked[1] + ranked[2]) / 2.0', '(ranked[0] + ranked[1] + ranked[2] + ranked[3]) / 4.0']),
    shared: swap(right.marks, ['int ranked[4];\n    memcpy(ranked, marks, sizeof marks);', 'int *ranked = marks;']),
    unsorted: swap(right.marks, ['    qsort(ranked, 4, sizeof ranked[0], smaller);\n', '']),
    whole: swap(right.marks, ['/ 2.0', '/ 2 * 1.0']),
  },
  words: {
    lengths: swap(right.words, ['strcmp(a, b) == 0', 'strlen(a) == strlen(b)']),
    both: swap(right.words, ['letters(a)', 'letters(b)']),
    bytes: swap(right.words, ['letters(a)', '(int)strlen(a)']),
    address: swap(right.words, ['strcmp(a, b) == 0', '&a[0] == &b[0]']),
  },
  stock: {
    adds: swap(right.stock, ['            if (at == size) strcpy(names[size++], name);\n            scanf("%d", &stock[at]);', '            if (at == size) {\n                strcpy(names[size++], name);\n                stock[at] = 0;\n            }\n            int more;\n            scanf("%d", &more);\n            stock[at] += more;']),
    first: swap(right.stock, ['            if (at == size) strcpy(names[size++], name);\n            scanf("%d", &stock[at]);', '            int count;\n            scanf("%d", &count);\n            if (at < size) continue;\n            strcpy(names[size++], name);\n            stock[at] = count;']),
    zero: swap(right.stock, ['none', '0']),
    empty: swap(right.stock, ['else if (at < size)', 'else if (at < size && stock[at] > 0)']),
  },
}
export default slips
