#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> fw, a;                          // Fenwick tree of b[i] = (-1)^(i+1) * a[i]
void add(int i, long long d) { for (; i <= n; i += i & -i) fw[i] += d; }
long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }
long long sgn(int i) { return i % 2 ? 1 : -1; }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    fw.assign(n + 1, 0);
    a.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) { cin >> a[i]; add(i, sgn(i) * a[i]); }
    string out;
    while (q--) {
        int k, u;
        long long v;
        cin >> k >> u >> v;
        if (k == 1) { add(u, sgn(u) * (v - a[u])); a[u] = v; }
        else {
            long long s = prefix((int)v) - prefix(u - 1);
            out += to_string(sgn(u) * s) + '\n';  // flip when l is even
        }
    }
    cout << out;
}
