#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> sm, sv, ad;                     // sum; pending set value; pending add
vector<char> has;                                 // is a set pending?

void setAll(int v, int len, long long x) { sm[v] = x * len; has[v] = 1; sv[v] = x; ad[v] = 0; }
void addAll(int v, int len, long long x) {
    sm[v] += x * len;
    if (has[v]) sv[v] += x; else ad[v] += x;      // fold an add into a pending set
}
void push(int v, int l, int m, int r) {
    if (has[v]) { setAll(2 * v, m - l + 1, sv[v]); setAll(2 * v + 1, r - m, sv[v]); has[v] = 0; }
    if (ad[v]) { addAll(2 * v, m - l + 1, ad[v]); addAll(2 * v + 1, r - m, ad[v]); ad[v] = 0; }
}
void build(int v, int l, int r, const vector<long long>& a) {
    if (l == r) { sm[v] = a[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
void update(int v, int l, int r, int ql, int qr, int kind, long long x) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { kind == 1 ? addAll(v, r - l + 1, x) : setAll(v, r - l + 1, x); return; }
    int m = (l + r) / 2;
    push(v, l, m, r);
    update(2 * v, l, m, ql, qr, kind, x); update(2 * v + 1, m + 1, r, ql, qr, kind, x);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return sm[v];
    int m = (l + r) / 2;
    push(v, l, m, r);
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    vector<long long> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    sm.assign(4 * n, 0); sv.assign(4 * n, 0); ad.assign(4 * n, 0); has.assign(4 * n, 0);
    build(1, 1, n, a);
    string out;
    while (q--) {
        int k, l, r;
        cin >> k >> l >> r;
        if (k == 3) out += to_string(query(1, 1, n, l, r)) + '\n';
        else { long long x; cin >> x; update(1, 1, n, l, r, k, x); }
    }
    cout << out;
}
