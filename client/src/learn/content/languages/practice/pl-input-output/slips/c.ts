import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  'price-tag': {
    'no-price': swap(s['price-tag'], ['    int price;\n    if (scanf("%d", &price) != 1) return 1;\n    printf("%s costs %d rupees\\n", item, price);', '    printf("%s costs rupees\\n", item);']),
    glued: swap(s['price-tag'], ['%s costs %d rupees', '%scosts%d rupees']),
  },
  date: {
    spaces: swap(s.date, ['%d/%d/%d', '%d / %d / %d']),
    american: swap(s.date, ['n", day, month', 'n", month, day']),
  },
  plates: {
    one: swap(s.plates, ['price * plates', 'price']),
    digits: swap(s.plates, ['%.2f', '%.1f']),
  },
  tickets: {
    leftover: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    int tickets, price;
    char name[50];
    if (scanf("%d %d", &tickets, &price) != 2) return 1;
    if (!fgets(name, sizeof name, stdin)) return 1;
    name[strcspn(name, "\n")] = '\0';
    printf("%s\n", name);
    printf("Total:%7d\n", tickets * price);
    return 0;
}
`,
    narrow: swap(s.tickets, ['Total:%7d', 'Total: %d']),
    one: swap(s.tickets, ['tickets * price', 'price']),
  },
}
export default slips
