#include <bits/stdc++.h>
using namespace std;

int n;
vector<vector<int>> adj;
vector<int> sz, bpar, q_;
vector<char> removed_;

// Finds the centroid of the piece that contains start (iteratively).
int centroidOf(int start) {
    q_.clear(); q_.push_back(start); bpar[start] = 0;
    for (size_t i = 0; i < q_.size(); i++) {              // BFS over the piece
        int v = q_[i];
        for (int u : adj[v]) if (u != bpar[v] && !removed_[u]) { bpar[u] = v; q_.push_back(u); }
    }
    for (int i = (int)q_.size() - 1; i >= 0; i--) {       // subtree sizes, children first
        int v = q_[i];
        sz[v] = 1;
        for (int u : adj[v]) if (u != bpar[v] && !removed_[u]) sz[v] += sz[u];
    }
    int total = q_.size(), c = start;
    while (true) {                                        // walk towards a part bigger than half
        int next = 0;
        for (int u : adj[c]) if (u != bpar[c] && !removed_[u] && sz[u] > total / 2) next = u;
        if (!next) return c;
        c = next;
    }
}
// Depths from c in the branch that starts at neighbour u (BFS, distances from c).
void branchDepths(int c, int u, vector<int>& out) {
    out.clear();
    vector<pair<int,int>> st = {{u, c}};
    vector<int> d = {1};
    for (size_t i = 0; i < st.size(); i++) {
        auto [v, p] = st[i];
        out.push_back(d[i]);
        for (int w : adj[v]) if (w != p && !removed_[w]) { st.push_back({w, v}); d.push_back(d[i] + 1); }
    }
}
void readTree() {
    adj.assign(n + 1, {}); sz.assign(n + 1, 0); bpar.assign(n + 1, 0); removed_.assign(n + 1, 0);
    for (int i = 0; i < n - 1; i++) { int a, b; scanf("%d %d", &a, &b); adj[a].push_back(b); adj[b].push_back(a); }
}

int main() {
    int m;
    scanf("%d %d", &n, &m);
    readTree();
    vector<vector<pair<int,int>>> anc(n + 1);             // (centroid ancestor, distance)
    vector<int> pieces = {1};
    while (!pieces.empty()) {
        int c = centroidOf(pieces.back()); pieces.pop_back();
        vector<pair<int,int>> st = {{c, 0}};              // BFS from c over its piece
        vector<int> d = {0};
        for (size_t i = 0; i < st.size(); i++) {
            auto [v, p] = st[i];
            anc[v].push_back({c, d[i]});
            for (int w : adj[v]) if (w != p && !removed_[w]) { st.push_back({w, v}); d.push_back(d[i] + 1); }
        }
        removed_[c] = 1;
        for (int u : adj[c]) if (!removed_[u]) pieces.push_back(u);
    }
    const int INF = 1e9;
    vector<int> best(n + 1, INF);                         // best[c]: nearest red node to centroid c
    auto paint = [&](int v) { for (auto [c, dd] : anc[v]) best[c] = min(best[c], dd); };
    paint(1);
    while (m--) {
        int t, v;
        scanf("%d %d", &t, &v);
        if (t == 1) paint(v);
        else {
            int r = INF;
            for (auto [c, dd] : anc[v]) r = min(r, best[c] + dd);
            printf("%d\n", r);
        }
    }
}
