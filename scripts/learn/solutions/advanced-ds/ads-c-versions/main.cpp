#include <bits/stdc++.h>
using namespace std;

const int MAXN = 20005, MAXNODES = 2 * MAXN + MAXN * 18;
int lc[MAXNODES], rc[MAXNODES], nodes = 0, n;
long long sm[MAXNODES], a[MAXN];

int build(int lo, int hi) {                               // version 0
    int cur = nodes++;
    if (lo == hi) { sm[cur] = a[lo]; return cur; }
    int mid = (lo + hi) / 2;
    lc[cur] = build(lo, mid); rc[cur] = build(mid + 1, hi);
    sm[cur] = sm[lc[cur]] + sm[rc[cur]];
    return cur;
}
int update(int prev, int lo, int hi, int i, long long x) {   // copy the path, share the rest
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

int main() {
    int q;
    scanf("%d %d", &n, &q);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    vector<int> roots = {build(0, n - 1)};
    while (q--) {
        int t, v, b; long long c;
        scanf("%d %d %d %lld", &t, &v, &b, &c);
        if (t == 1) roots.push_back(update(roots[v], 0, n - 1, b - 1, c));
        else printf("%lld\n", query(roots[v], 0, n - 1, b - 1, (int)c - 1));
    }
}
