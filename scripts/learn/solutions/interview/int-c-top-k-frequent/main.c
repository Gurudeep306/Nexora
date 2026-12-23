#include <stdio.h>
#include <stdlib.h>

typedef struct { int song, cnt; } Item;

static int byValue(const void *x, const void *y) {
    int a = *(const int *)x, b = *(const int *)y;
    return (a > b) - (a < b);
}
static int byRank(const void *x, const void *y) {          /* more requests, then smaller song */
    const Item *p = x, *q = y;
    if (p->cnt != q->cnt) return q->cnt - p->cnt;
    return (p->song > q->song) - (p->song < q->song);
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), byValue);                     /* equal songs sit together: count runs */
    Item *v = malloc(sizeof(Item) * n);
    int d = 0;
    for (int i = 0; i < n; ) {
        int j = i;
        while (j < n && a[j] == a[i]) j++;
        v[d].song = a[i]; v[d].cnt = j - i; d++;
        i = j;
    }
    qsort(v, d, sizeof(Item), byRank);
    for (int i = 0; i < k; i++) printf(i ? " %d" : "%d", v[i].song);
    printf("\n");
    free(a); free(v);
    return 0;
}
