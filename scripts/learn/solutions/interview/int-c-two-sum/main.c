#include <stdio.h>
#include <stdlib.h>

/* C has no hash map, so sort (value, index) pairs once. For each j, binary search
   finds the partner value's smallest index; it counts only if that index is below j.
   O(n log n) overall. */
typedef struct { long long v; int i; } Item;

static int cmp(const void *x, const void *y) {
    const Item *p = x, *q = y;
    if (p->v != q->v) return p->v < q->v ? -1 : 1;
    return p->i - q->i;
}

/* index of the first item with value v in sorted s, or -1 */
static int lower(const Item *s, int n, long long v) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (s[mid].v < v) lo = mid + 1; else hi = mid;
    }
    return (lo < n && s[lo].v == v) ? lo : -1;
}

int main(void) {
    int n;
    long long T;
    if (scanf("%d %lld", &n, &T) != 2) return 0;
    long long *a = malloc(n * sizeof *a);
    Item *s = malloc(n * sizeof *s);
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); s[i].v = a[i]; s[i].i = i; }
    qsort(s, n, sizeof *s, cmp);
    for (int j = 0; j < n; j++) {
        int k = lower(s, n, T - a[j]);  /* smallest index holding the partner value */
        if (k >= 0 && s[k].i < j) {
            printf("%d %d\n", s[k].i, j);
            return 0;
        }
    }
    printf("-1\n");
    return 0;
}
