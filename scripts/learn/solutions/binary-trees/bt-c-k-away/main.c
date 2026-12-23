#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int par[MAXN], dist[MAXN], q[MAXN];
long long res[MAXN];

int cmpll(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    long long target;
    scanf("%lld", &target);
    long long K; scanf("%lld", &K);
    for (int i = 1; i <= n; i++) {
        dist[i] = -1;
        if (L[i]) par[L[i]] = i;
        if (R[i]) par[R[i]] = i;
    }
    int src = 1;
    for (int i = 1; i <= n; i++) if (val[i] == target) src = i;
    int head = 0, tail = 0;
    dist[src] = 0;
    q[tail++] = src;
    while (head < tail) {
        int x = q[head++];
        int nb[3] = {L[x], R[x], par[x]};
        for (int k = 0; k < 3; k++) {
            int y = nb[k];
            if (y && dist[y] < 0) { dist[y] = dist[x] + 1; q[tail++] = y; }
        }
    }
    int cnt = 0;
    for (int i = 1; i <= n; i++) if (dist[i] == K) res[cnt++] = val[i];
    qsort(res, cnt, sizeof(long long), cmpll);
    if (cnt == 0) puts("NONE");
    for (int i = 0; i < cnt; i++) printf(i + 1 < cnt ? "%lld " : "%lld\n", res[i]);
    return 0;
}
