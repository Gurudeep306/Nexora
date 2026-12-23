#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int cams = 0;

int state(int x) {
    if (x == 0) return 2;
    int a = state(L[x]), b = state(R[x]);
    if (a == 0 || b == 0) { cams++; return 1; }
    if (a == 1 || b == 1) return 2;
    return 0;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    if (state(1) == 0) cams++;
    printf("%d\n", cams);
    return 0;
}
