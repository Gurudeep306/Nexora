import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/c'

/** Each note that fits is taken, in the order they come. */
const rush = prog`
#include <stdbool.h>
#include <stdio.h>

bool can_pay(const int *notes, int n, int i, int price) {
    if (price == 0) {
        return true;
    }
    if (i == n) {
        return false;
    }
    if (notes[i] <= price) {
        return can_pay(notes, n, i + 1, price - notes[i]);
    }
    return can_pay(notes, n, i + 1, price);
}

int main(void) {
    // This part reads price and notes.
    int price;
    if (scanf("%d", &price) != 1) return 1;
    int notes[100];
    int n = 0;
    while (n < 100 && scanf("%d", &notes[n]) == 1) n++;

    bool paid = can_pay(notes, n, 0, price);
    puts(paid ? "yes" : "no");
    return 0;
}
`

const slips: PackSlips = {
  rounds: {
    'one-more': swap(s.rounds, ['        return 0;', '        return 1;']),
    'odd-one': swap(s.rounds, ['    return 1 + rounds((n + 1) / 2);', '    return 1 + rounds(n / 2);']),
  },
  brackets: {
    'open-only': swap(s.brackets, ['    draw(n - 1);\n    printf(")");', '    draw(n - 1);']),
    'side-by-side': swap(s.brackets, ['    draw(n - 1);\n    printf(")");', '    printf(")");\n    draw(n - 1);']),
  },
  mirror: {
    'ends-only': swap(s.mirror, [' && same(word, left + 1, right - 1)', '']),
    turned: swap(s.mirror, ['"yes" : "no"', '"no" : "yes"']),
  },
  'exact-change': {
    rush,
    enough: swap(s['exact-change'], ['    if (price == 0) {\n        return true;\n    }\n    if (i == n || price < 0) {', '    if (price <= 0) {\n        return true;\n    }\n    if (i == n) {']),
    'small-first': swap(rush, ['    bool paid = can_pay(notes, n, 0, price);', '    for (int i = 0; i < n; i++) {\n        for (int j = i + 1; j < n; j++) {\n            if (notes[j] < notes[i]) {\n                int note = notes[i];\n                notes[i] = notes[j];\n                notes[j] = note;\n            }\n        }\n    }\n    bool paid = can_pay(notes, n, 0, price);']),
    neighbours: swap(s['exact-change'], ['    if (price == 0) {\n        return true;\n    }\n    if (i == n || price < 0) {\n        return false;\n    }\n    return can_pay(notes, n, i + 1, price - notes[i]) || can_pay(notes, n, i + 1, price);', '    for (int from = i; from < n; from++) {\n        int sum = 0;\n        for (int k = from; k < n; k++) {\n            sum += notes[k];\n            if (sum == price) {\n                return true;\n            }\n        }\n    }\n    return false;']),
  },
}
export default slips
