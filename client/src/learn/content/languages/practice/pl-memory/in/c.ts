import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    joined: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

int *joined(const int *a, int n, const int *b, int m) {
    // calloc gives n + m places, all 0
    int *fresh = calloc(n + m, sizeof *fresh);
    // your code here
    return fresh;
}

void show(const int *xs, int n) {
    for (int i = 0; i < n; i++) printf("%d ", xs[i]);
    printf("\n");
}

int main(void) {
    // This part reads n, m and the two lists.
    int n, m, a[50], b[50];
    if (scanf("%d %d", &n, &m) != 2 || n > 50 || m > 50) return 1;
    for (int i = 0; i < n; i++) if (scanf("%d", &a[i]) != 1) return 1;
    for (int i = 0; i < m; i++) if (scanf("%d", &b[i]) != 1) return 1;

    int *fresh = joined(a, n, b, m);
    show(a, n);
    show(b, m);
    show(fresh, n + m);
    free(fresh);
    return 0;
}
`,
      idiom: 'Whoever calls `joined` has to call `free`. Say so in a comment above the function.',
    },
    photos: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int boxes[3] = {0, 0, 0};
    int *photos[100];
    int days = 0;

    // This part reads one box after the other.
    int box;
    while (days < 100 && scanf("%d", &box) == 1) {
        boxes[box - 1]++;
        // your code here: keep a copy in photos[days], and count the day
    }

    for (int d = 0; d < days; d++) {
        printf("%d %d %d\n", photos[d][0], photos[d][1], photos[d][2]);
        free(photos[d]);
    }
    return 0;
}
`,
      idiom: '`memcpy(photo, boxes, sizeof boxes)` copies all three at once.',
    },
    highest: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char stack[50][20], best[50][20];
    int height = 0, record = 0;

    // This part reads one word after the other.
    char word[20];
    while (scanf("%19s", word) == 1) {
        // your code here
        strcpy(stack[height], word);
    }

    for (int i = 0; i < record; i++) printf("%s ", best[i]);
    printf("\n");
    return 0;
}
`,
      idiom: '`best = stack` is not allowed for arrays in C. `memcpy` copies the bytes, all rows at once.',
    },
    named: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    // The names are single small letters. holds[0] belongs to a, holds[25] to z.
    int holds[26] = {0};    // 0: leads nowhere

    // your code here
    // This part reads line by line: x is the name to change, y is new, none or a name.
    char x, y[10];
    while (scanf(" %c %9s", &x, y) == 2) {
        holds[x - 'a'] = 0;
    }

    int alive = 0;
    // and here
    printf("%d\n", alive);
    return 0;
}
`,
      idiom: "In a real C program, a block nobody leads to can't be freed any more: that is a leak.",
    },
  },
}
export default pack
