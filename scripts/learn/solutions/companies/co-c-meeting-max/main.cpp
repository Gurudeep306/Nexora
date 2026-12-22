#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long, long long>> m(n);         // (end, start)
    for (auto &[e, s] : m) cin >> s >> e;
    sort(m.begin(), m.end());                        // earliest end first
    long long end = LLONG_MIN; int cnt = 0;
    for (auto &[e, s] : m)
        if (s >= end) { cnt++; end = e; }            // fits after the last chosen meeting
    cout << cnt << "\n";
}
