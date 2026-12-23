#include <stdio.h>
#include <stdlib.h>

#define MAXN 20005
int L[MAXN], R[MAXN], sz[MAXN], pri[MAXN], nodes = 0;   /* node 0 = empty */
long long val[MAXN], sum_[MAXN], out_[MAXN];
char rev[MAXN];
int st[MAXN];

int new_node(long long x) { ++nodes; val[nodes] = sum_[nodes] = x; sz[nodes] = 1; pri[nodes] = rand(); return nodes; }
void pull(int t) { sz[t] = 1 + sz[L[t]] + sz[R[t]]; sum_[t] = val[t] + sum_[L[t]] + sum_[R[t]]; }
void push(int t) {                                       /* hand the reverse flag to the children */
    if (t && rev[t]) { int x = L[t]; L[t] = R[t]; R[t] = x; rev[L[t]] ^= 1; rev[R[t]] ^= 1; rev[t] = 0; }
}
void split(int t, int k, int *a, int *b) {               /* a: the first k elements, b: the rest */
    if (!t) { *a = *b = 0; return; }
    push(t);
    if (sz[L[t]] < k) { split(R[t], k - sz[L[t]] - 1, &R[t], b); *a = t; }
    else { split(L[t], k, a, &L[t]); *b = t; }
    pull(t);
}
int merge(int a, int b) {                                /* a's elements come first */
    if (!a || !b) return a | b;
    if (pri[a] > pri[b]) { push(a); R[a] = merge(R[a], b); pull(a); return a; }
    push(b); L[b] = merge(a, L[b]); pull(b); return b;
}
int collect(int t) {                                     /* in-order into out_, without recursion */
    int top = 0, k = 0;
    while (t || top) {
        while (t) { push(t); st[top++] = t; t = L[t]; }
        t = st[--top];
        out_[k++] = val[t];
        t = R[t];
    }
    return k;
}

int main(void) {
    int n, m, root = 0;
    srand(20261222);
    if (scanf("%d %d", &n, &m) != 2) return 0;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); root = merge(root, new_node(x)); }
    while (m--) {
        int l, r, a, b, c;
        scanf("%d %d", &l, &r);
        split(root, l - 1, &a, &b);
        split(b, r - l + 1, &b, &c);                     /* b = the piece l..r */
        root = merge(merge(b, a), c);                    /* paste it at the front */
    }
    int k = collect(root);
    for (int i = 0; i < k; i++) printf("%lld%c", out_[i], i + 1 == k ? '\n' : ' ');
    return 0;
}
