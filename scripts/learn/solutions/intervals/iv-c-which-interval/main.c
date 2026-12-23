#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    if (scanf("%d", &n) != 1) return 0;
    int *S = malloc(sizeof(int) * n), *E = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &S[i], &E[i]);
    scanf("%d", &q);
    while (q--) {
        int x;
        scanf("%d", &x);
        int lo = 0, hi = n;
        while (lo < hi) { int mid = (lo + hi) / 2; if (S[mid] <= x) lo = mid + 1; else hi = mid; }
        int i = lo - 1;
        if (i >= 0 && x <= E[i]) printf("%d %d\n", S[i], E[i]);
        else puts("-1");
    }
    free(S); free(E);
    return 0;
}
