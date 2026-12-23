#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    vector<char> seen(n + 1, 0);
    vector<int> q, reps;
    q.reserve(n);
    for (int s = 1; s <= n; s++) {
        if (seen[s]) continue;
        reps.push_back(s);  // first city found in its component = its smallest
        q.clear();
        seen[s] = 1;
        q.push_back(s);
        for (size_t h = 0; h < q.size(); h++)
            for (int v : adj[q[h]])
                if (!seen[v]) { seen[v] = 1; q.push_back(v); }
    }
    string out = to_string(reps.size() - 1) + "\n";
    for (size_t i = 0; i + 1 < reps.size(); i++)  // chain the groups together
        out += to_string(reps[i]) + " " + to_string(reps[i + 1]) + "\n";
    cout << out;
    return 0;
}
