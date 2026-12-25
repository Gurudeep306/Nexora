import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  joined: prog`
#include <stdio.h>
#include <stdlib.h>

int *joined(const int *a, int n, const int *b, int m) {
    int *fresh = malloc((n + m) * sizeof *fresh);
    for (int i = 0; i < n; i++) {
        fresh[i] = a[i];
    }
    for (int i = 0; i < m; i++) {
        fresh[n + i] = b[i];
    }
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
  photos: prog`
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
        int *photo = malloc(3 * sizeof *photo);
        for (int i = 0; i < 3; i++) {
            photo[i] = boxes[i];
        }
        photos[days] = photo;
        days++;
    }

    for (int d = 0; d < days; d++) {
        printf("%d %d %d\n", photos[d][0], photos[d][1], photos[d][2]);
        free(photos[d]);
    }
    return 0;
}
`,
  highest: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char stack[50][20], best[50][20];
    int height = 0, record = 0;

    // This part reads one word after the other.
    char word[20];
    while (scanf("%19s", word) == 1) {
        if (strcmp(word, "-") == 0) {
            height--;
        } else {
            strcpy(stack[height], word);
            height++;
            if (height > record) {
                record = height;
                memcpy(best, stack, sizeof best);
            }
        }
    }

    for (int i = 0; i < record; i++) printf("%s ", best[i]);
    printf("\n");
    return 0;
}
`,
  named: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    // The names are single small letters. holds[0] belongs to a, holds[25] to z.
    int holds[26] = {0};    // 0: leads nowhere

    int made = 0;
    // This part reads line by line: x is the name to change, y is new, none or a name.
    char x, y[10];
    while (scanf(" %c %9s", &x, y) == 2) {
        if (strcmp(y, "new") == 0) {
            made++;
            holds[x - 'a'] = made;
        } else if (strcmp(y, "none") == 0) {
            holds[x - 'a'] = 0;
        } else {
            holds[x - 'a'] = holds[y[0] - 'a'];
        }
    }

    int alive = 0;
    bool counted[101] = {false};
    for (int i = 0; i < 26; i++) {
        if (holds[i] != 0 && !counted[holds[i]]) {
            counted[holds[i]] = true;
            alive++;
        }
    }
    printf("%d\n", alive);
    return 0;
}
`,
}
export default solutions
