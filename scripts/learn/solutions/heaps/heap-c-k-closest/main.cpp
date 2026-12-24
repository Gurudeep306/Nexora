#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    priority_queue<tuple<long long, long long, long long>> h;   // max-heap of (dist², x, y)
    for (int i = 0; i < n; i++) {
        long long x, y;
        cin >> x >> y;
        h.push({x * x + y * y, x, y});
        if ((int)h.size() > k) h.pop();              // drop the farthest
    }
    vector<tuple<long long, long long, long long>> best;
    while (!h.empty()) { best.push_back(h.top()); h.pop(); }
    reverse(best.begin(), best.end());
    for (auto& [d, x, y] : best) cout << x << " " << y << "\n";
}
