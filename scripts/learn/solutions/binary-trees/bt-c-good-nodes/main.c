#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int countGood(int x, long long best) {
    if (x == 0) return 0;
    int good = val[x] >= best ? 1 : 0;
    long long b2 = best > val[x] ? best : val[x];
    return good + countGood(L[x], b2) + countGood(R[x], b2);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    printf("%d\n", countGood(1, -(1LL << 62)));
    return 0;
}
