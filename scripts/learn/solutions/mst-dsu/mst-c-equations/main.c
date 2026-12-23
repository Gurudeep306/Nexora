#include <stdio.h>
#include <stdlib.h>

static int *parent, *sz;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    parent = malloc((n + 1) * sizeof(int));
    sz = malloc((n + 1) * sizeof(int));
    int *na = malloc(m * sizeof(int)), *nb = malloc(m * sizeof(int));
    for (int i = 0; i <= n; i++) { parent[i] = i; sz[i] = 1; }
    int cnt = 0;
    for (int i = 0; i < m; i++) {
        int a, b;
        char op[3];
        if (scanf("%d %2s %d", &a, op, &b) != 3) break;
        if (op[0] == '=') {
            a = find(a); b = find(b);
            if (a != b) {
                if (sz[a] < sz[b]) { int t = a; a = b; b = t; }
                parent[b] = a;
                sz[a] += sz[b];
            }
        } else {
            na[cnt] = a; nb[cnt] = b; cnt++;
        }
    }
    for (int i = 0; i < cnt; i++)
        if (find(na[i]) == find(nb[i])) { puts("NO"); return 0; }
    puts("YES");
    return 0;
}
