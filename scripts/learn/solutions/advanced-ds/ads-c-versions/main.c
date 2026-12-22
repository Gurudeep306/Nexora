#include <stdio.h>

#define MAXN 20005
#define MAXNODES (2 * MAXN + MAXN * 18)
int lc[MAXNODES], rc[MAXNODES], nodes = 0, roots[MAXN + 1];
long long sm[MAXNODES], a[MAXN];

int build(int lo, int hi) {                               /* version 0 */
    int cur = nodes++;
    if (lo == hi) { sm[cur] = a[lo]; return cur; }
    int mid = (lo + hi) / 2;
    lc[cur] = build(lo, mid); rc[cur] = build(mid + 1, hi);
    sm[cur] = sm[lc[cur]] + sm[rc[cur]];
    return cur;
}
int update(int prev, int lo, int hi, int i, long long x) {   /* copy the path, share the rest */
    int cur = nodes++;
    lc[cur] = lc[prev]; rc[cur] = rc[prev];
    if (lo == hi) { sm[cur] = x; return cur; }
    int mid = (lo + hi) / 2;
    if (i <= mid) lc[cur] = update(lc[prev], lo, mid, i, x);
    else rc[cur] = update(rc[prev], mid + 1, hi, i, x);
    sm[cur] = sm[lc[cur]] + sm[rc[cur]];
    return cur;
}
long long query(int node, int lo, int hi, int l, int r) {
    if (r < lo || hi < l) return 0;
    if (l <= lo && hi <= r) return sm[node];
    int mid = (lo + hi) / 2;
    return query(lc[node], lo, mid, l, r) + query(rc[node], mid + 1, hi, l, r);
}

int main(void) {
    int n, q, versions = 1;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    roots[0] = build(0, n - 1);
    while (q--) {
        int t, v, b; long long c;
        scanf("%d %d %d %lld", &t, &v, &b, &c);
        if (t == 1) roots[versions++] = update(roots[v], 0, n - 1, b - 1, c);
        else printf("%lld\n", query(roots[v], 0, n - 1, b - 1, (int)c - 1));
    }
    return 0;
}
