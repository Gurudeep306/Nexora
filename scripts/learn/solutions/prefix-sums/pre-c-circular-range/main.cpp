#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> P(n + 1, 0);
    for (int i = 0; i < n; i++) { long long x; cin >> x; P[i + 1] = P[i] + x; }
    string out;
    while (q--) {
        int l, r;
        cin >> l >> r;
        long long s = l <= r ? P[r + 1] - P[l] : (P[n] - P[l]) + P[r + 1];   // tail + head when it wraps
        out += to_string(s);
        out += '\n';
    }
    cout << out;
}
