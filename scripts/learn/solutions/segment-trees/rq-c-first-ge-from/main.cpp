#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> t;                              // maximum of each node's range

void build(int v, int lo, int hi, const vector<long long>& a) {
    if (lo == hi) { t[v] = a[lo]; return; }
    int m = (lo + hi) / 2;
    build(2 * v, lo, m, a); build(2 * v + 1, m + 1, hi, a);
    t[v] = max(t[2 * v], t[2 * v + 1]);
}
void update(int v, int lo, int hi, int i, long long x) {
    if (lo == hi) { t[v] = x; return; }
    int m = (lo + hi) / 2;
    if (i <= m) update(2 * v, lo, m, i, x); else update(2 * v + 1, m + 1, hi, i, x);
    t[v] = max(t[2 * v], t[2 * v + 1]);
}
int find(int v, int lo, int hi, int l, long long x) {   // smallest i >= l in lo..hi with a[i] >= x
    if (hi < l || t[v] < x) return -1;            // nothing here can qualify
    if (lo == hi) return lo;
    int m = (lo + hi) / 2;
    int r = find(2 * v, lo, m, l, x);             // left first: positions in order
    return r != -1 ? r : find(2 * v + 1, m + 1, hi, l, x);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    vector<long long> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    t.assign(4 * n, 0);
    build(1, 1, n, a);
    string out;
    while (q--) {
        int k, u;
        long long v;
        cin >> k >> u >> v;
        if (k == 1) update(1, 1, n, u, v);
        else out += to_string(find(1, 1, n, u, v)) + '\n';
    }
    cout << out;
}
