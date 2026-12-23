#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long cap;
    cin >> n >> cap;
    vector<pair<long long,long long>> b(n);          // (units, count)
    for (auto& [u, c] : b) cin >> c >> u;
    sort(b.rbegin(), b.rend());                      // most units per box first
    long long total = 0;
    for (auto [u, c] : b) {
        if (cap == 0) break;
        long long take = min(c, cap);
        total += take * u;
        cap -= take;
    }
    cout << total << "\n";
}
