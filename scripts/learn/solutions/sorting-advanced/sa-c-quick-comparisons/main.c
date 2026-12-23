#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), cnt = 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int *los = malloc(sizeof(int) * (2 * n + 2)), *his = malloc(sizeof(int) * (2 * n + 2)), top = 0;
    los[top] = 0; his[top] = n - 1; top++;
    while (top > 0) {
        top--;
        int lo = los[top], hi = his[top];
        if (lo >= hi) continue;
        long long p = a[hi], t;
        int i = lo - 1;
        for (int j = lo; j < hi; j++) {
            cnt++;
            if (a[j] <= p) { i++; t = a[i]; a[i] = a[j]; a[j] = t; }
        }
        t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;
        los[top] = i + 2; his[top] = hi; top++;
        los[top] = lo; his[top] = i; top++;
    }
    printf("%lld\n", cnt);
    return 0;
}
