#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m, p;
    if (scanf("%d %d %d", &n, &m, &p) != 3) return 0;
    long long *A = malloc(sizeof(long long) * n), *B = malloc(sizeof(long long) * m), *C = malloc(sizeof(long long) * p);
    long long *out = malloc(sizeof(long long) * n);
    for (int t = 0; t < n; t++) scanf("%lld", &A[t]);
    for (int t = 0; t < m; t++) scanf("%lld", &B[t]);
    for (int t = 0; t < p; t++) scanf("%lld", &C[t]);
    int i = 0, j = 0, k = 0, cnt = 0;
    while (i < n && j < m && k < p) {
        if (A[i] == B[j] && B[j] == C[k]) {
            long long v = A[i];
            out[cnt++] = v;
            while (i < n && A[i] == v) i++;
            while (j < m && B[j] == v) j++;
            while (k < p && C[k] == v) k++;
        } else {
            long long lo = A[i];
            if (B[j] < lo) lo = B[j];
            if (C[k] < lo) lo = C[k];
            if (A[i] == lo) i++;
            if (B[j] == lo) j++;
            if (C[k] == lo) k++;
        }
    }
    printf("%d\n", cnt);
    for (int t = 0; t < cnt; t++) printf(t + 1 < cnt ? "%lld " : "%lld\n", out[t]);
    return 0;
}
