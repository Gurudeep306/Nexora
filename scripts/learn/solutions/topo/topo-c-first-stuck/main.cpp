#include <bits/stdc++.h>
using namespace std;

int n, m;
vector<int> eu, ev;

bool acyclic(int k) { // do the first k rules still allow an order?
    vector<vector<int>> adj(n + 1);
    vector<int> ind(n + 1, 0);
    for (int i = 0; i < k; i++) {
        adj[eu[i]].push_back(ev[i]);
        ind[ev[i]]++;
    }
    vector<int> q;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q.push_back(x);
    for (size_t h = 0; h < q.size(); h++)
        for (int v : adj[q[h]]) if (--ind[v] == 0) q.push_back(v);
    return (int)q.size() == n;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n >> m;
    eu.resize(m);
    ev.resize(m);
    for (int i = 0; i < m; i++) cin >> eu[i] >> ev[i];
    if (acyclic(m)) {
        cout << 0 << '\n';
        return 0;
    }
    int lo = 1, hi = m;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (acyclic(mid)) lo = mid + 1; // still fine: the cycle closes later
        else hi = mid;
    }
    cout << lo << '\n';
}
