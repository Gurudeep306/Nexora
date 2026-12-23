#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    long long *A = malloc(sizeof(long long) * n), *B = malloc(sizeof(long long) * m);
    long long *out = malloc(sizeof(long long) * (n < m ? n : m));
    for (int k = 0; k < n; k++) scanf("%lld", &A[k]);
    for (int k = 0; k < m; k++) scanf("%lld", &B[k]);
    int i = 0, j = 0, cnt = 0;
    while (i < n && j < m) {
        if (A[i] < B[j]) i++;
        else if (A[i] > B[j]) j++;
        else {
            long long v = A[i];
            out[cnt++] = v;
            while (i < n && A[i] == v) i++;
            while (j < m && B[j] == v) j++;
        }
    }
    printf("%d\n", cnt);
    for (int k = 0; k < cnt; k++) printf(k + 1 < cnt ? "%lld " : "%lld\n", out[k]);
    return 0;
}
