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
long long rightPart[MAXN];

int leaf(int x) { return L[x] == 0 && R[x] == 0; }

void leaves(int x) {
    if (x == 0) return;
    if (leaf(x)) { out[cnt++] = val[x]; return; }
    leaves(L[x]);
    leaves(R[x]);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    out[cnt++] = val[1];
    if (!leaf(1)) {
        for (int x = L[1]; x && !leaf(x); x = L[x] ? L[x] : R[x]) out[cnt++] = val[x];
        leaves(1);
        int rc = 0;
        for (int x = R[1]; x && !leaf(x); x = R[x] ? R[x] : L[x]) rightPart[rc++] = val[x];
        while (rc > 0) out[cnt++] = rightPart[--rc];
    }
    for (int i = 0; i < cnt; i++) printf(i + 1 < cnt ? "%lld " : "%lld\n", out[i]);
    return 0;
}
