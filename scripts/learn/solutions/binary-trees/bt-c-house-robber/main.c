#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

long long takeV[MAXN], skipV[MAXN];

static long long mx(long long a, long long b) { return a > b ? a : b; }

void go(int x) {
    if (x == 0) return;
    go(L[x]);
    go(R[x]);
    takeV[x] = val[x] + skipV[L[x]] + skipV[R[x]];
    skipV[x] = mx(takeV[L[x]], skipV[L[x]]) + mx(takeV[R[x]], skipV[R[x]]);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    go(1);  /* index 0 stays (0, 0): the empty child */
    printf("%lld\n", mx(takeV[1], skipV[1]));
    return 0;
}
