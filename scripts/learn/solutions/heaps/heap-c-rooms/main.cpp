#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<long long, long long>> iv(n);
    for (auto& [s, e] : iv) cin >> s >> e;
    sort(iv.begin(), iv.end());                      // by start time
    priority_queue<long long, vector<long long>, greater<long long>> ends;   // busy rooms
    size_t best = 0;
    for (auto [s, e] : iv) {
        while (!ends.empty() && ends.top() <= s) ends.pop();   // these rooms are free again
        ends.push(e);
        best = max(best, ends.size());
    }
    cout << best << "\n";
}
