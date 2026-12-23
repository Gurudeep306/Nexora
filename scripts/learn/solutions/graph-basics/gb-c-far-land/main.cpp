#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int R, C;
    cin >> R >> C;
    string g;
    for (int r = 0; r < R; r++) {
        string row;
        cin >> row;
        g += row;
    }
    int N = R * C;
    vector<int> dist(N, -1), q;
    for (int i = 0; i < N; i++)
        if (g[i] == '1') { dist[i] = 0; q.push_back(i); }  // all land starts together
    if (q.empty() || (int)q.size() == N) { cout << -1 << '\n'; return 0; }
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h], r = u / C, c = u % C;
        if (r > 0 && dist[u - C] == -1) { dist[u - C] = dist[u] + 1; q.push_back(u - C); }
        if (r < R - 1 && dist[u + C] == -1) { dist[u + C] = dist[u] + 1; q.push_back(u + C); }
        if (c > 0 && dist[u - 1] == -1) { dist[u - 1] = dist[u] + 1; q.push_back(u - 1); }
        if (c < C - 1 && dist[u + 1] == -1) { dist[u + 1] = dist[u] + 1; q.push_back(u + 1); }
    }
    cout << dist[q.back()] << '\n';  // the last cell reached is the farthest from land
    return 0;
}
