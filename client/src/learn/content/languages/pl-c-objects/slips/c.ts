import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  account: {
    strict: swap(done.account, ['x > a->money', 'x >= a->money']),
    'takes-anyway': swap(done.account, ['    if (x > a->money) return false;\n    a->money -= x;\n    return true;', '    a->money -= x;\n    return a->money >= 0;']),
  },
  stack: {
    queue: swap(done.stack, ['    *x = s->items[--s->n];', '    *x = s->items[0];\n    s->n--;\n    for (int i = 0; i < s->n; i++) s->items[i] = s->items[i + 1];']),
    small: swap(done.stack, ['s->n == 3', 's->n >= 2']),
  },
  create: {
    borrowed: swap(done.create, ['    p->name = malloc(strlen(name) + 1);\n    if (p->name == NULL) {\n        free(p);\n        return NULL;\n    }\n    strcpy(p->name, name);\n', '    p->name = (char *)name;\n    (void)strlen;\n']),
    short: swap(done.create, ['malloc(strlen(name) + 1)', 'malloc(2)'], ['    strcpy(p->name, name);\n', "    p->name[0] = name[0];\n    p->name[1] = '\\0';\n    (void)strlen;\n"]),
  },
  pay: {
    'member-10': swap(done.pay, ['return p - 10;', 'return p * 9 / 10;']),
    'all-full': swap(done.pay, ['c.price = half;', 'c.price = full;'], ['c.price = less;', 'c.price = full;'], ['Customer c = {full};', 'Customer c = {half ? full : less};']),
  },
}
export default slips
