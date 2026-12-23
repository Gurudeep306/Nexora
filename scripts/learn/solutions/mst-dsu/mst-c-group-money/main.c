#include <stdio.h>
#include <stdlib.h>

static int *parent, *sz;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    parent = malloc((n + 1) * sizeof(int));
    sz = malloc((n + 1) * sizeof(int));
    long long *money = calloc(n + 1, sizeof(long long));
    for (int i = 0; i <= n; i++) { parent[i] = i; sz[i] = 1; }
    for (int i = 1; i <= n; i++) if (scanf("%lld", &money[i]) != 1) return 0;
    while (q--) {
        int k, a;
        if (scanf("%d %d", &k, &a) != 2) break;
        if (k == 1) {
            int b;
            if (scanf("%d", &b) != 1) break;
            int ra = find(a), rb = find(b);
            if (ra != rb) {
                if (sz[ra] < sz[rb]) { int t = ra; ra = rb; rb = t; }
                parent[rb] = ra;
                sz[ra] += sz[rb];
                money[ra] += money[rb];
            }
        } else if (k == 2) {
            printf("%lld\n", money[find(a)]);
        } else {
            long long x;
            if (scanf("%lld", &x) != 1) break;
            money[find(a)] += x;
        }
    }
    return 0;
}
