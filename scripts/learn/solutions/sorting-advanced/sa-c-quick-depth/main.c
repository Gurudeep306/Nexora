#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int *los = malloc(sizeof(int) * (2 * n + 2)), *his = malloc(sizeof(int) * (2 * n + 2)), *ds = malloc(sizeof(int) * (2 * n + 2));
    int best = 0, top = 1;
    los[0] = 0; his[0] = n - 1; ds[0] = 1;
    while (top > 0) {
        top--;
        int lo = los[top], hi = his[top], d = ds[top];
        if (lo >= hi) continue;
        if (d > best) best = d;
        long long p = a[hi], t;
        int i = lo - 1;
        for (int j = lo; j < hi; j++)
            if (a[j] <= p) { i++; t = a[i]; a[i] = a[j]; a[j] = t; }
        t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;
        los[top] = i + 2; his[top] = hi; ds[top] = d + 1; top++;
        los[top] = lo; his[top] = i; ds[top] = d + 1; top++;
    }
    printf("%d\n", best);
    return 0;
}
