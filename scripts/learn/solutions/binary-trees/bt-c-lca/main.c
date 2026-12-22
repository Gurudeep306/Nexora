#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

long long P, Q;

/* returns the LCA's node if both p and q are below x, else whichever of them is below x, else 0 */
int lca(int x) {
    if (x == 0) return 0;
    if (val[x] == P || val[x] == Q) return x;
    int a = lca(L[x]), b = lca(R[x]);
    if (a && b) return x;
    return a ? a : b;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    scanf("%lld %lld", &P, &Q);
    printf("%lld\n", val[lca(1)]);
    return 0;
}
