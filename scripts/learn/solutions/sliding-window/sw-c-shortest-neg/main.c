#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long S;
    if (scanf("%d %lld", &n, &S) != 2) return 0;
    long long *P = malloc(sizeof(long long) * (n + 1));
    P[0] = 0;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); P[i + 1] = P[i] + x; }
    int *dq = malloc(sizeof(int) * (n + 1)), h = 0, t = 0, best = n + 1;
    for (int j = 0; j <= n; j++) {
        while (t > h && P[j] - P[dq[h]] >= S) { if (j - dq[h] < best) best = j - dq[h]; h++; }
        while (t > h && P[dq[t - 1]] >= P[j]) t--;
        dq[t++] = j;
    }
    printf("%d\n", best > n ? -1 : best);
    return 0;
}
