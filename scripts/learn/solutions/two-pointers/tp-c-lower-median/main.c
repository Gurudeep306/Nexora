#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    long long *A = malloc(sizeof(long long) * n), *B = malloc(sizeof(long long) * m);
    for (int k = 0; k < n; k++) scanf("%lld", &A[k]);
    for (int k = 0; k < m; k++) scanf("%lld", &B[k]);
    int need = (n + m + 1) / 2, i = 0, j = 0;
    long long v = 0;
    for (int step = 0; step < need; step++) {
        if (j == m || (i < n && A[i] <= B[j])) v = A[i++];
        else v = B[j++];
    }
    printf("%lld\n", v);
    return 0;
}
