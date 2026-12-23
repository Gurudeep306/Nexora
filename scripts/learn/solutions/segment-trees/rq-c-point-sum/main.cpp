#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> fw;                             // Fenwick tree, 1-based
void add(int i, long long d) { for (; i <= n; i += i & -i) fw[i] += d; }
long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    fw.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) { long long x; cin >> x; add(i, x); }
    string out;
    while (q--) {
        int t, u;
        long long v;
        cin >> t >> u >> v;
        if (t == 1) add(u, v);
        else out += to_string(prefix(v) - prefix(u - 1)) + '\n';
    }
    cout << out;
}
