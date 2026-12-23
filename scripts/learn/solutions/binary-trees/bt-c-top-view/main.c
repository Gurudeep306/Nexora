#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

#define OFF 1000
long long seen[2 * OFF + 1];
int has[2 * OFF + 1];
int qx[MAXN], qc[MAXN];

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    int head = 0, tail = 0;
    qx[tail] = 1; qc[tail++] = OFF;
    while (head < tail) {
        int x = qx[head], c = qc[head++];
        if (!has[c]){ seen[c] = val[x]; has[c] = 1; }
        if (L[x]) { qx[tail] = L[x]; qc[tail++] = c - 1; }
        if (R[x]) { qx[tail] = R[x]; qc[tail++] = c + 1; }
    }
    int printed = 0;
    for (int c = 0; c <= 2 * OFF; c++)
        if (has[c]) printf(printed++ ? " %lld" : "%lld", seen[c]);
    printf("\n");
    return 0;
}
