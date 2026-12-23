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

void invert(int x) {
    if (x == 0) return;
    int t = L[x]; L[x] = R[x]; R[x] = t;
    invert(L[x]);
    invert(R[x]);
}

void pre(int x) {
    if (x == 0) return;
    out[cnt++] = val[x];
    pre(L[x]);
    pre(R[x]);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    invert(1);
    pre(1);
    for (int i = 0; i < cnt; i++) printf(i + 1 < cnt ? "%lld " : "%lld\n", out[i]);
    return 0;
}
