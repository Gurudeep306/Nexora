#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; long long w; cin >> n >> k >> w;
    vector<pair<long long, long long>> pr(n);          // (capital needed, profit)
    for (auto& [c, p] : pr) cin >> c >> p;
    sort(pr.begin(), pr.end());
    priority_queue<long long> pq;                       // profits we can afford
    int i = 0;
    for (int step = 0; step < k; step++) {
        while (i < n && pr[i].first <= w) pq.push(pr[i++].second);
        if (pq.empty()) break;                          // nothing affordable
        w += pq.top(); pq.pop();                        // the biggest profit
    }
    cout << w << "\n";
}
