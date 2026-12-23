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

long long pairsWithin(vector<int>& ds, int k) {         // pairs i < j with ds[i] + ds[j] <= k
    sort(ds.begin(), ds.end());
    long long t = 0;
    int i = 0, j = (int)ds.size() - 1;
    while (i < j) {
        if (ds[i] + ds[j] <= k) { t += j - i; i++; }
        else j--;
    }
    return t;
}

int main() {
    int k;
    scanf("%d %d", &n, &k);
    readTree();
    vector<int> depths, all;
    long long total = 0;
    vector<int> pieces = {1};
    while (!pieces.empty()) {
        int c = centroidOf(pieces.back()); pieces.pop_back();
        all = {0};                                        // the centroid itself, depth 0
        for (int u : adj[c]) {
            if (removed_[u]) continue;
            branchDepths(c, u, depths);
            all.insert(all.end(), depths.begin(), depths.end());
            total -= pairsWithin(depths, k);              // both ends in one branch: not through c
        }
        total += pairsWithin(all, k);
        removed_[c] = 1;
        for (int u : adj[c]) if (!removed_[u]) pieces.push_back(u);
    }
    printf("%lld\n", total);
}
