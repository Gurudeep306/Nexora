#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long,long long>> p(2 * n);
    for (auto& [a, b] : p) cin >> a >> b;
    sort(p.begin(), p.end(), [](auto& x, auto& y) { return x.first - x.second < y.first - y.second; });
    long long total = 0;
    for (int i = 0; i < 2 * n; i++) total += i < n ? p[i].first : p[i].second;   // cheapest switches go to A
    cout << total << "\n";
}
