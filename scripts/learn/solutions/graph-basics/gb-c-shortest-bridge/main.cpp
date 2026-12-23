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
    auto nbrs = [&](int u, int out[4]) {
        int r = u / C, c = u % C, k = 0;
        if (r > 0) out[k++] = u - C;
        if (r < R - 1) out[k++] = u + C;
        if (c > 0) out[k++] = u - 1;
        if (c < C - 1) out[k++] = u + 1;
        return k;
    };
    vector<int> dist(R * C, -1), q, st;
    int first = g.find('1');
    dist[first] = 0;
    q.push_back(first);
    st.push_back(first);
    int nb[4];
    while (!st.empty()) {  // phase 1: flood the first island; all of it starts at distance 0
        int u = st.back();
        st.pop_back();
        int k = nbrs(u, nb);
        for (int j = 0; j < k; j++)
            if (g[nb[j]] == '1' && dist[nb[j]] == -1) { dist[nb[j]] = 0; q.push_back(nb[j]); st.push_back(nb[j]); }
    }
    for (size_t h = 0; h < q.size(); h++) {  // phase 2: multi-source BFS through the water
        int u = q[h], k = nbrs(u, nb);
        for (int j = 0; j < k; j++) {
            int v = nb[j];
            if (dist[v] != -1) continue;
            if (g[v] == '1') { cout << dist[u] << '\n'; return 0; }  // land not in the first island
            dist[v] = dist[u] + 1;
            q.push_back(v);
        }
    }
    cout << -1 << '\n';
    return 0;
}
