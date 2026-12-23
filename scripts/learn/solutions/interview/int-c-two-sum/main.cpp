#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long T;
    cin >> n >> T;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    unordered_map<long long, int> first;  // value -> smallest index seen
    first.reserve(n * 2);
    for (int j = 0; j < n; j++) {
        auto it = first.find(T - a[j]);
        if (it != first.end()) {
            cout << it->second << ' ' << j << '\n';
            return 0;
        }
        first.emplace(a[j], j);  // keeps the earlier index if a[j] is already there
    }
    cout << -1 << '\n';
}
