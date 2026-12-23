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
        g += row;  // cell (r, c) at index r * C + c
    }
    const int N = R * C, INF = 1 << 30;
    auto nbrs = [&](int u, int out[4]) {
        int r = u / C, c = u % C, k = 0;
        if (r > 0) out[k++] = u - C;
        if (r < R - 1) out[k++] = u + C;
        if (c > 0) out[k++] = u - 1;
        if (c < C - 1) out[k++] = u + 1;
        return k;
    };
    vector<int> fire(N, INF), me(N, -1), q;
    for (int i = 0; i < N; i++)
        if (g[i] == 'F') { fire[i] = 0; q.push_back(i); }  // every fire starts together
    int nb[4];
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h], k = nbrs(u, nb);
        for (int j = 0; j < k; j++)
            if (g[nb[j]] != '#' && fire[nb[j]] == INF) { fire[nb[j]] = fire[u] + 1; q.push_back(nb[j]); }
    }
    q.clear();
    int a = g.find('A');
    me[a] = 0;
    q.push_back(a);
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h], r = u / C, c = u % C;
        if (r == 0 || r == R - 1 || c == 0 || c == C - 1) { cout << me[u] + 1 << '\n'; return 0; }  // step off
        int k = nbrs(u, nb);
        for (int j = 0; j < k; j++) {
            int v = nb[j];
            if (g[v] != '#' && me[v] == -1 && me[u] + 1 < fire[v]) { me[v] = me[u] + 1; q.push_back(v); }  // before fire
        }
    }
    cout << -1 << '\n';
    return 0;
}
