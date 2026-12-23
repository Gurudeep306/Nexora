#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int N, k;
    cin >> N >> k;
    vector<int> jump(N + 1);
    iota(jump.begin(), jump.end(), 0);
    for (int i = 0; i < k; i++) {
        int a, b;
        cin >> a >> b;
        jump[a] = b;
    }
    vector<int> dist(N + 1, -1);
    queue<int> q;
    dist[1] = 0;
    q.push(1);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int d = 1; d <= 6 && u + d <= N; d++) {
            int v = jump[u + d];  // where you end up after any snake or ladder
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
        }
    }
    cout << dist[N] << '\n';
    return 0;
}
