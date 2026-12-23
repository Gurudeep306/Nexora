#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long m, k;
    if (scanf("%d %lld %lld", &n, &m, &k) != 3) return 0;
    int *b = malloc(sizeof(int) * n);
    int lo = 2000000000, hi = 0;
    for (int i = 0; i < n; i++) {
        scanf("%d", &b[i]);
        if (b[i] < lo) lo = b[i];
        if (b[i] > hi) hi = b[i];
    }
    if (m * k > n) { puts("-1"); free(b); return 0; }
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long cnt = 0, run = 0;
        for (int i = 0; i < n; i++) {
            if (b[i] <= mid) { if (++run == k) { cnt++; run = 0; } }
            else run = 0;
        }
        if (cnt >= m) hi = mid; else lo = mid + 1;
    }
    printf("%d\n", lo);
    free(b);
    return 0;
}
