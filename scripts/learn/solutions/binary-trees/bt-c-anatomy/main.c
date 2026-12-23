#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int height(int x) {
    if (x == 0) return 0;
    int a = height(L[x]), b = height(R[x]);
    return 1 + (a > b ? a : b);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    int leaves = 0;
    for (int i = 1; i <= n; i++)
        if (L[i] == 0 && R[i] == 0) leaves++;
    printf("%d %d %d\n", leaves, n - leaves, height(1));
    return 0;
}
