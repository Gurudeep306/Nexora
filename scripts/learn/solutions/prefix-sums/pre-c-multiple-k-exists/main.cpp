#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    // (remainder, position): position i stands for the prefix before index i, so P[0] is (0, 0)
    vector<pair<long long, int>> v(n + 1);
    v[0] = {0, 0};
    long long r = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        r = (r + x) % k;
        v[i + 1] = {r, i + 1};
    }
    sort(v.begin(), v.end());
    bool ok = false;
    for (int i = 0, j; i <= n && !ok; i = j) {
        for (j = i; j <= n && v[j].first == v[i].first; j++) {}
        if (v[j - 1].second - v[i].second >= 2) ok = true;   // earliest and latest of one remainder
    }
    cout << (ok ? "YES" : "NO") << '\n';
}
