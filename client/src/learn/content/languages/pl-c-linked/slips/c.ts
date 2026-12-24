import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  find: {
    stops: swap(done.find, ['p = head; p != NULL;', 'p = head; p->next != NULL;']),
    length: swap(done.find, ['return -1;', 'return i;']),
  },
  append: {
    front: swap(done.append, ['    n->next = NULL;\n\n    if (*head == NULL) {\n        *head = n;\n        return;\n    }\n    Node *p = *head;\n    while (p->next != NULL) p = p->next;\n    p->next = n;', '    n->next = *head;\n    *head = n;']),
    empty: swap(done.append, ['    if (*head == NULL) {\n        *head = n;\n        return;\n    }\n', '']),
  },
  'remove-all': {
    'only-one': swap(done['remove-all'], ['            free(dead);\n', '            free(dead);\n            return;\n']),
    jumps: swap(done['remove-all'], ['            free(dead);\n        } else {\n            link = &(*link)->next;\n        }', '            free(dead);\n        }\n        if (*link != NULL) link = &(*link)->next;']),
  },
  height: {
    count: swap(done.height, ['1 + (l > r ? l : r)', '1 + l + r']),
    shorter: swap(done.height, ['l > r', 'l < r']),
  },
}
export default slips
