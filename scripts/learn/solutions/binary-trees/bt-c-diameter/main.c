#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int best = 0;

int h(int x) {
    if (x == 0) return 0;
    int a = h(L[x]), b = h(R[x]);
    if (a + b > best) best = a + b;
    return 1 + (a > b ? a : b);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    h(1);
    printf("%d\n", best);
    return 0;
}
