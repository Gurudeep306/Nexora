#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long,long long>> j(n);         // (t, w)
    for (auto& [t, w] : j) cin >> t >> w;
    sort(j.begin(), j.end(), [](auto& a, auto& b) { return a.first * b.second < b.first * a.second; });
    long long clock = 0, cost = 0;
    for (auto [t, w] : j) { clock += t; cost += w * clock; }
    cout << cost << "\n";
}
