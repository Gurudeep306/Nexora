#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int m;
long long val2[MAXN];
int L2[MAXN], R2[MAXN];

int same(int x, int y) {
    if (x == 0 || y == 0) return x == y;
    if (val[x] != val2[y]) return 0;
    return same(L[x], L2[y]) && same(R[x], R2[y]);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    scanf("%d", &m);
    for (int i = 1; i <= m; i++) scanf("%lld %d %d", &val2[i], &L2[i], &R2[i]);
    int found = 0;
    for (int x = 1; x <= n && !found; x++)
        if (same(x, 1)) found = 1;
    puts(found ? "YES" : "NO");
    return 0;
}
