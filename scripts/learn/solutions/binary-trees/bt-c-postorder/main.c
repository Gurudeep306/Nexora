#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

long long out[MAXN];
int cnt = 0;

void dfs(int x) {
    if (x == 0) return;
    dfs(L[x]);
    dfs(R[x]);
    out[cnt++] = val[x];
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    dfs(1);
    for (int i = 0; i < cnt; i++) printf(i + 1 < cnt ? "%lld " : "%lld\n", out[i]);
    return 0;
}
