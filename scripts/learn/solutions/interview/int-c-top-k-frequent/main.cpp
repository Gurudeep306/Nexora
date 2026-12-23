#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; cin >> n >> k;
    unordered_map<int, int> cnt;
    for (int i = 0; i < n; i++) { int x; cin >> x; cnt[x]++; }
    vector<pair<int, int>> v(cnt.begin(), cnt.end());
    sort(v.begin(), v.end(), [](auto &p, auto &q) {
        return p.second != q.second ? p.second > q.second : p.first < q.first;   // more requests, then smaller song
    });
    for (int i = 0; i < k; i++) cout << v[i].first << (i + 1 < k ? ' ' : '\n');
}
