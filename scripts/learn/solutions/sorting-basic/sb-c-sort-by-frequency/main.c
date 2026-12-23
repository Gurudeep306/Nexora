#include <stdio.h>
#include <stdlib.h>

struct run { int cnt; long long val; };

static int cmp_ll(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

static int cmp_run(const void *p, const void *q) {
    const struct run *x = p, *y = q;
    if (x->cnt != y->cnt) return y->cnt - x->cnt;
    return (x->val > y->val) - (x->val < y->val);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp_ll);
    struct run *r = malloc(sizeof(struct run) * n);
    int m = 0;
    for (int i = 0; i < n;) {
        int j = i;
        while (j < n && a[j] == a[i]) j++;
        r[m].cnt = j - i;
        r[m].val = a[i];
        m++;
        i = j;
    }
    qsort(r, m, sizeof(struct run), cmp_run);
    int printed = 0;
    for (int k = 0; k < m; k++)
        for (int t = 0; t < r[k].cnt; t++) printf(++printed < n ? "%lld " : "%lld\n", r[k].val);
    return 0;
}
