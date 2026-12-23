#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; cin >> n >> k;
    unordered_map<string, int> cnt;
    for (int i = 0; i < n; i++) { string w; cin >> w; cnt[w]++; }
    vector<pair<string, int>> e(cnt.begin(), cnt.end());
    sort(e.begin(), e.end(), [](auto &x, auto &y) {
        return x.second != y.second ? x.second > y.second : x.first < y.first;   // count down, then word up
    });
    for (int i = 0; i < k; i++) cout << e[i].first << " " << e[i].second << "\n";
}
