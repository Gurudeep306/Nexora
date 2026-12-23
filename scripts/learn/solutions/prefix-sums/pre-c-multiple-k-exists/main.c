#include <stdio.h>
#include <stdlib.h>

typedef struct { long long r; int pos; } Item;

static int cmp(const void *a, const void *b) {
    const Item *x = a, *y = b;
    if (x->r != y->r) return (x->r > y->r) - (x->r < y->r);
    return x->pos - y->pos;
}

int main(void) {
    int n;
    long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    Item *v = malloc(sizeof(Item) * (n + 1));
    v[0].r = 0; v[0].pos = 0;
    long long r = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        r = (r + x) % k;
        v[i + 1].r = r; v[i + 1].pos = i + 1;
    }
    qsort(v, n + 1, sizeof(Item), cmp);
    int ok = 0;
    for (int i = 0, j; i <= n && !ok; i = j) {
        for (j = i; j <= n && v[j].r == v[i].r; j++) {}
        if (v[j - 1].pos - v[i].pos >= 2) ok = 1;
    }
    puts(ok ? "YES" : "NO");
    return 0;
}
