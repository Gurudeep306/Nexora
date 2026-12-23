#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<string, int>> r(n);
    for (auto& [name, m] : r) cin >> name >> m;
    stable_sort(r.begin(), r.end(), [](const auto& x, const auto& y) { return x.second > y.second; });
    for (auto& [name, m] : r) cout << name << ' ' << m << '\n';
}
