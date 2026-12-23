#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<pair<long long, int>> p(n);
    for (auto& [h, k] : p) cin >> h >> k;
    sort(p.begin(), p.end(), [](auto& a, auto& b) {
        return a.first != b.first ? a.first > b.first : a.second < b.second;   // tallest first
    });
    vector<pair<long long, int>> q;
    for (auto& x : p) q.insert(q.begin() + x.second, x);   // k taller people are in front
    for (auto& [h, k] : q) cout << h << " " << k << "\n";
}
