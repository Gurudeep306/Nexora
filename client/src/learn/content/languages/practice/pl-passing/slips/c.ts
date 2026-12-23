import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  'clock-on': {
    untouched: swap(s['clock-on'], ['    *minute += passed;\n    if (*minute >= 60) {\n        *minute -= 60;\n        *hour = (*hour + 1) % 24;', '    int h = *hour, m = *minute + passed;\n    if (m >= 60) {\n        m -= 60;\n        h = (h + 1) % 24;']),
    seventy: swap(s['clock-on'], ['    *minute += passed;\n    if (*minute >= 60) {\n        *minute -= 60;\n        *hour = (*hour + 1) % 24;\n    }', '    *minute += passed;']),
    sixty: swap(s['clock-on'], ['    if (*minute >= 60) {', '    if (*minute > 60) {']),
  },
  'back-of-queue': {
    lost: swap(s['back-of-queue'], ['    int first = queue[0];\n    for (int i = 1; i < n; i++) {\n        queue[i - 1] = queue[i];\n    }\n    int last = n - 1;\n    queue[last] = first;', '    for (int i = 1; i < n; i++) {\n        queue[i - 1] = queue[i];\n    }\n    int last = n - 1;\n    queue[last] = queue[0];']),
    same: prog`
#include <stdio.h>

void next_turn(int *queue, int n) {
    // nothing reaches the list
}

int main(void) {
    // This part reads queue.
    int queue[100];
    int n = 0;
    while (n < 100 && scanf("%d", &queue[n]) == 1) n++;

    for (int i = 0; i < n; i++) printf("%d ", queue[i]);
    printf("\n");
    return 0;
}
`,
  },
  pour: {
    spill: swap(s.pour, ['int amount = room - *to;\n    if (*from < amount) {\n        amount = *from;\n    }', 'int amount = *from;']),
    magic: swap(s.pour, ['*from -= amount;\n', '']),
  },
  'in-place': {
    spoiled: prog`
#include <stdio.h>
#include <stdlib.h>

int by_size(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}

int in_place(int *row, int n) {
    int *own = row;
    qsort(own, n, sizeof own[0], by_size);
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (own[i] == row[i]) {
            count++;
        }
    }
    return count;
}

int main(void) {
    // This part reads row.
    int row[100];
    int n = 0;
    while (n < 100 && scanf("%d", &row[n]) == 1) n++;

    printf("%d\n", in_place(row, n));
    for (int i = 0; i < n; i++) printf("%d ", row[i]);
    printf("\n");
    return 0;
}
`,
    movers: swap(s['in-place'], ['own[i] == row[i]', 'own[i] != row[i]']),
  },
}
export default slips
