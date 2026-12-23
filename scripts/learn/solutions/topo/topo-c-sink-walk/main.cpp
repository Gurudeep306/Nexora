#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<int> nxt(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        if (nxt[u] == 0 || v < nxt[u]) nxt[u] = v; // keep the smallest way out of u
    }
    int u;
    cin >> u;
    int steps = 0;
    while (nxt[u]) { // no cycle, so this stops within n - 1 steps
        u = nxt[u];
        steps++;
    }
    cout << u << ' ' << steps << '\n';
}
