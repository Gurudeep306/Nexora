#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int best = 0;

int arm(int x) {
    if (x == 0) return 0;
    int la = arm(L[x]), ra = arm(R[x]);
    int a = (L[x] && val[L[x]] == val[x]) ? la + 1 : 0;
    int b = (R[x] && val[R[x]] == val[x]) ? ra + 1 : 0;
    if (a + b > best) best = a + b;
    return a > b ? a : b;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    arm(1);
    printf("%d\n", best);
    return 0;
}
