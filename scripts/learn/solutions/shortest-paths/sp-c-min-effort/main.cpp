#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int r, c;
    cin >> r >> c;
    vector<int> h(r * c);
    for (int &x : h) cin >> x;
    vector<int> e(r * c, INT_MAX);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    e[0] = 0;
    pq.push({0, 0});
    int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
    while (!pq.empty()) {
        auto [cur, i] = pq.top();
        pq.pop();
        if (cur > e[i]) continue;
        int y = i / c, x = i % c;
        for (int k = 0; k < 4; k++) {
            int ny = y + dy[k], nx = x + dx[k];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
            int j = ny * c + nx;
            int cand = max(cur, abs(h[j] - h[i])); // a route costs its largest step
            if (cand < e[j]) { e[j] = cand; pq.push({cand, j}); }
        }
    }
    cout << e[r * c - 1] << '\n';
}
