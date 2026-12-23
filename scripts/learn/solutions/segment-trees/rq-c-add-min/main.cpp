#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> mn, lz;                         // minimum of the range; add the children still owe

void apply(int v, long long x) { mn[v] += x; lz[v] += x; }
void push(int v) { if (lz[v]) { apply(2 * v, lz[v]); apply(2 * v + 1, lz[v]); lz[v] = 0; } }
void build(int v, int l, int r, const vector<long long>& a) {
    if (l == r) { mn[v] = a[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
    mn[v] = min(mn[2 * v], mn[2 * v + 1]);
}
void update(int v, int l, int r, int ql, int qr, long long x) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, x); return; }   // the whole node shifts by x
    push(v);
    int m = (l + r) / 2;
    update(2 * v, l, m, ql, qr, x); update(2 * v + 1, m + 1, r, ql, qr, x);
    mn[v] = min(mn[2 * v], mn[2 * v + 1]);
}
long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return LLONG_MAX;
    if (ql <= l && r <= qr) return mn[v];
    push(v);
    int m = (l + r) / 2;
    return min(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    vector<long long> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    mn.assign(4 * n, 0);
    lz.assign(4 * n, 0);
    build(1, 1, n, a);
    string out;
    while (q--) {
        int k, l, r;
        cin >> k >> l >> r;
        if (k == 1) { long long x; cin >> x; update(1, 1, n, l, r, x); }
        else out += to_string(query(1, 1, n, l, r)) + '\n';
    }
    cout << out;
}
