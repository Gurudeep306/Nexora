#include <stdio.h>
#include <stdlib.h>

/* Sort (value, index) pairs: equal values become neighbours in index order,
   so the closest repeat of a value is always between two adjacent items. */
typedef struct { int v, i; } Item;

static int cmp(const void *x, const void *y) {
    const Item *p = x, *q = y;
    if (p->v != q->v) return p->v < q->v ? -1 : 1;
    return p->i - q->i;
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    Item *s = malloc(n * sizeof *s);
    for (int i = 0; i < n; i++) { scanf("%d", &s[i].v); s[i].i = i; }
    qsort(s, n, sizeof *s, cmp);
    int found = 0;
    for (int t = 1; t < n; t++)
        if (s[t].v == s[t - 1].v && s[t].i - s[t - 1].i <= k) found = 1;
    puts(found ? "YES" : "NO");
    free(s);
    return 0;
}
