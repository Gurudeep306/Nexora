#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    unordered_map<long long, int> cnt;
    cnt.reserve(2 * n);
    for (int i = 0; i < n; i++) { long long x; cin >> x; cnt[x]++; }
    vector<pair<int, long long>> v;                 // (-count, value) sorts in the wanted order
    for (auto& [x, c] : cnt) v.push_back({-c, x});
    sort(v.begin(), v.end());
    for (int i = 0; i < k; i++) cout << v[i].second << (i + 1 < k ? ' ' : '\n');
}
