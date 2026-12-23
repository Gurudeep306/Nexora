#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long c;
    cin >> n >> c;
    vector<long long> D(1002, 0);
    for (int i = 0; i < n; i++) {
        int p, f, t;
        cin >> p >> f >> t;
        D[f] += p;                                   // they get in at f
        D[t] -= p;                                   // and free their seats at t
    }
    long long run = 0;
    bool ok = true;
    for (long long x : D) { run += x; if (run > c) { ok = false; break; } }
    cout << (ok ? "YES" : "NO") << '\n';
}
