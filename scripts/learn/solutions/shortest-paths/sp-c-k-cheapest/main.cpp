#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }
    int k;
    cin >> k;
    vector<int> pops(n + 1, 0);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<>> pq;
    pq.push({0, 1});
    vector<ll> out;
    while (!pq.empty() && (int)out.size() < k) {
        auto [c, u] = pq.top();
        pq.pop();
        if (pops[u] >= k) continue; // u already has its k cheapest routes
        pops[u]++;
        if (u == n) out.push_back(c);
        for (auto [v, w] : adj[u])
            if (pops[v] < k) pq.push({c + w, v});
    }
    for (int i = 0; i < k; i++) cout << out[i] << (i + 1 == k ? '\n' : ' ');
}
