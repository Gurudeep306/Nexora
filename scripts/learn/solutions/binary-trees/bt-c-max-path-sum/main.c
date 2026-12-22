#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <limits.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

long long best = LLONG_MIN;

long long arm(int x) {
    if (x == 0) return 0;
    long long a = arm(L[x]), b = arm(R[x]);
    if (a < 0) a = 0;
    if (b < 0) b = 0;
    if (val[x] + a + b > best) best = val[x] + a + b;
    return val[x] + (a > b ? a : b);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    arm(1);
    printf("%lld\n", best);
    return 0;
}
