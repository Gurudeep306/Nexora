#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<pair<long long, long long>> eng(n);       // (efficiency, speed)
    for (auto& e : eng) cin >> e.second;
    for (auto& e : eng) cin >> e.first;
    sort(eng.rbegin(), eng.rend());                  // highest efficiency first
    priority_queue<long long, vector<long long>, greater<long long>> h;   // the k fastest so far
    long long total = 0, best = 0;
    for (auto [e, s] : eng) {
        h.push(s);
        total += s;
        if ((int)h.size() > k) { total -= h.top(); h.pop(); }
        best = max(best, total * e);                 // e is the smallest efficiency so far
    }
    cout << best << "\n";
}
