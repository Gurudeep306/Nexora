#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<string, int>> r(n);
    for (auto& [name, m] : r) cin >> name >> m;
    sort(r.begin(), r.end(), [](const auto& x, const auto& y) {
        if (x.second != y.second) return x.second > y.second;   // marks, high first
        return x.first < y.first;                               // then name, A to Z
    });
    for (auto& [name, m] : r) cout << name << ' ' << m << '\n';
}
