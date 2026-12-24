#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> a(n + 1), d(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];
    while (q--) {
        int l, r;
        long long x;
        cin >> l >> r >> x;
        d[l] += x;                                // the jump up at l
        d[r + 1] -= x;                            // and back down after r
    }
    long long run = 0;
    string out;
    for (int i = 1; i <= n; i++) {
        run += d[i];
        out += to_string(a[i] + run) + (i == n ? '\n' : ' ');
    }
    cout << out;
}
