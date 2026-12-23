#include <stdio.h>
#include <stdlib.h>

#define MAXN 30005
int L[MAXN], R[MAXN], key[MAXN], sz[MAXN], pri[MAXN], nodes = 0;   /* node 0 = empty */

int new_node(int k) { ++nodes; key[nodes] = k; pri[nodes] = rand(); sz[nodes] = 1; return nodes; }
void pull(int t) { sz[t] = 1 + sz[L[t]] + sz[R[t]]; }

void split(int t, int k, int *a, int *b) {                  /* a: keys < k, b: keys >= k */
    if (!t) { *a = *b = 0; return; }
    if (key[t] < k) { split(R[t], k, &R[t], b); *a = t; }
    else { split(L[t], k, a, &L[t]); *b = t; }
    pull(t);
}
int merge(int a, int b) {                                   /* every key of a < every key of b */
    if (!a || !b) return a | b;
    if (pri[a] > pri[b]) { R[a] = merge(R[a], b); pull(a); return a; }
    L[b] = merge(a, L[b]); pull(b); return b;
}

int main(void) {
    int q, root = 0;
    srand(20261222);
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        int t, x;
        scanf("%d %d", &t, &x);
        if (t == 1) {
            int node = root;
            while (node && key[node] != x) node = x < key[node] ? L[node] : R[node];
            if (node) continue;                             /* already in the set */
            int a, b;
            split(root, x, &a, &b);
            root = merge(merge(a, new_node(x)), b);
        } else if (t == 2) {
            int a, b, mid;
            split(root, x, &a, &b);
            split(b, x + 1, &mid, &b);                      /* mid holds x, if it was there */
            root = merge(a, b);
        } else if (t == 3) {
            if (x > sz[root]) { puts("-1"); continue; }
            int node = root;
            for (;;) {
                if (x <= sz[L[node]]) node = L[node];
                else if (x == sz[L[node]] + 1) break;
                else { x -= sz[L[node]] + 1; node = R[node]; }
            }
            printf("%d\n", key[node]);
        } else {
            int node = root, c = 0;
            while (node) {
                if (key[node] < x) { c += sz[L[node]] + 1; node = R[node]; }
                else node = L[node];
            }
            printf("%d\n", c);
        }
    }
    return 0;
}
