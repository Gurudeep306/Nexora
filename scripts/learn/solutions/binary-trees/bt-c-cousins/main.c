#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int par[MAXN], dep[MAXN], st[MAXN];

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    long long x, y;
    scanf("%lld %lld", &x, &y);
    int top = 0;
    st[top++] = 1;
    while (top > 0) {
        int u = st[--top];
        int kids[2] = {L[u], R[u]};
        for (int k = 0; k < 2; k++) {
            int c = kids[k];
            if (c) { par[c] = u; dep[c] = dep[u] + 1; st[top++] = c; }
        }
    }
    int a = 0, b = 0;
    for (int i = 1; i <= n; i++) {
        if (val[i] == x) a = i;
        if (val[i] == y) b = i;
    }
    puts(dep[a] == dep[b] && par[a] != par[b] ? "YES" : "NO");
    return 0;
}
