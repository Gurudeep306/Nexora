#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    long long w;
    cin >> n >> k >> w;
    vector<pair<long long, long long>> proj(n);      // (capital needed, profit)
    for (auto& p : proj) cin >> p.second;
    for (auto& p : proj) cin >> p.first;
    sort(proj.begin(), proj.end());
    priority_queue<long long> h;                     // profits of affordable projects
    for (int j = 0, t = 0; t < k; t++) {
        while (j < n && proj[j].first <= w) h.push(proj[j++].second);
        if (h.empty()) break;                        // nothing affordable is left
        w += h.top();
        h.pop();
    }
    cout << w << "\n";
}
