import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  evens: prog`
#include <stdio.h>
#include <stdlib.h>

int *evens(const int *a, int n, int *count) {
    int *out = malloc((n + 1) * sizeof *out);
    if (out == NULL) return NULL;
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] % 2 == 0) out[k++] = a[i];
    }
    *count = k;
    return out;
}

int main(void) {
    int a[100], n = 0, count = 0;
    while (n < 100 && scanf("%d", &a[n]) == 1) n++;
    int *e = evens(a, n, &count);
    if (e == NULL) return 1;
    printf("%d:", count);
    for (int i = 0; i < count; i++) printf(" %d", e[i]);
    printf("\n");
    free(e);
    return 0;
}
`,
  push: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct { int *items; int count, cap; } List;

bool push(List *l, int x) {
    if (l->count == l->cap) {
        int bigger = l->cap * 2;
        int *moved = realloc(l->items, bigger * sizeof *moved);
        if (moved == NULL) return false;
        l->items = moved;
        l->cap = bigger;
    }
    l->items[l->count] = x;
    l->count++;
    return true;
}

int main(void) {
    List l = {malloc(2 * sizeof(int)), 0, 2};
    int x;
    if (l.items == NULL) return 1;
    while (scanf("%d", &x) == 1) {
        if (!push(&l, x)) return 1;
    }
    printf("%d of %d:", l.count, l.cap);
    for (int i = 0; i < l.count; i++) printf(" %d", l.items[i]);
    printf("\n");
    free(l.items);
    return 0;
}
`,
  mirror: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct { int x, y; } Point;

Point *mirror(Point *p) {
    Point *out = malloc(sizeof *out);
    if (out != NULL) *out = (Point){p->y, p->x};
    return out;
}

int main(void) {
    Point *a = malloc(sizeof *a);
    if (a == NULL || scanf("%d %d", &a->x, &a->y) != 2) return 1;
    Point *b = mirror(a);
    if (b == NULL) return 1;
    printf("%d %d\n%d %d\n", a->x, a->y, b->x, b->y);
    if (b != a) free(b);
    free(a);
    return 0;
}
`,
  join: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *join(const char *a, const char *b) {
    char *out = malloc(strlen(a) + strlen(b) + 1);
    if (out == NULL) return NULL;
    strcpy(out, a);
    strcpy(out + strlen(a), b);
    return out;
}

int main(void) {
    char a[50], b[50];
    if (scanf("%49s %49s", a, b) != 2) return 1;
    char *both = join(a, b);
    if (both == NULL) return 1;
    printf("%s\n", both);
    free(both);
    return 0;
}
`,
  release: prog`
#include <stdio.h>
#include <stdlib.h>

int taken = 0, back = 0;

void *take(size_t bytes) {
    taken++;
    return malloc(bytes);
}

void give(void *p) {
    back++;
    free(p);
}

void release(int **rows, int n) {
    for (int i = 0; i < n; i++) give(rows[i]);
    give(rows);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int **rows = take((n + 1) * sizeof *rows);
    if (rows == NULL) return 1;
    for (int i = 0; i < n; i++) rows[i] = take(4 * sizeof(int));
    release(rows, n);
    printf("%d taken, %d back\n", taken, back);
    return 0;
}
`,
}
export default solutions
