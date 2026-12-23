#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<vector<long long>> v(4, vector<long long>(n));
    for (auto& row : v) for (auto& x : row) cin >> x;
    unordered_map<long long, int> ab;
    ab.reserve(2 * n * n);
    for (long long a : v[0]) for (long long b : v[1]) ab[a + b]++;
    long long total = 0;
    for (long long c : v[2]) for (long long d : v[3]) {
        auto it = ab.find(-(c + d));
        if (it != ab.end()) total += it->second;
    }
    cout << total << '\n';
}
