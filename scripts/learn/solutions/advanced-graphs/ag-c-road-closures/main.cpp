#include <bits/stdc++.h>
using namespace std;

// Undirected low-links, iterative (a recursive DFS can be 10^5 calls deep).
// Fills bridge[i] for every road i, cut[v] for every town, sub[v] = towns in v's DFS subtree,
// and pe[v] = the road to v's DFS parent (-1 at a root).
void lowLinks(int n, const vector<int>& eu, const vector<int>& ev, vector<char>& bridge, vector<char>& cut, vector<int>& sub, vector<int>& pe) {
    int m = eu.size();
    vector<int> start(n + 2, 0), nb(2 * m), id(2 * m);
    for (int i = 0; i < m; i++) { start[eu[i] + 1]++; start[ev[i] + 1]++; }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    vector<int> fill(start.begin(), start.end());
    for (int i = 0; i < m; i++) {
        nb[fill[eu[i]]] = ev[i]; id[fill[eu[i]]++] = i;
        nb[fill[ev[i]]] = eu[i]; id[fill[ev[i]]++] = i;
    }
    vector<int> tin(n + 1, 0), low(n + 1, 0), it(n + 1, 0), kids(n + 1, 0), cs;
    bridge.assign(m, 0); cut.assign(n + 1, 0); sub.assign(n + 1, 1); pe.assign(n + 1, -1);
    int timer = 0;
    for (int s = 1; s <= n; s++) {
        if (tin[s]) continue;
        tin[s] = low[s] = ++timer; it[s] = start[s]; cs.push_back(s);
        while (!cs.empty()) {
            int u = cs.back();
            if (it[u] < start[u + 1]) {
                int v = nb[it[u]], i = id[it[u]++];
                if (i == pe[u]) continue;                       // the road we came in on
                if (tin[v]) low[u] = min(low[u], tin[v]);       // back edge
                else { tin[v] = low[v] = ++timer; it[v] = start[v]; pe[v] = i; cs.push_back(v); }
            } else {
                cs.pop_back();
                if (cs.empty()) break;
                int p = cs.back();
                low[p] = min(low[p], low[u]); sub[p] += sub[u]; kids[p]++;
                if (low[u] > tin[p]) bridge[pe[u]] = 1;
                if (low[u] >= tin[p] && pe[p] != -1) cut[p] = 1;
            }
        }
        if (kids[s] >= 2) cut[s] = 1;
    }
}

int main() {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    vector<int> eu(m), ev(m);
    for (int i = 0; i < m; i++) if (scanf("%d %d", &eu[i], &ev[i]) != 2) return 0;
    vector<char> bridge, cut;
    vector<int> sub, pe;
    lowLinks(n, eu, ev, bridge, cut, sub, pe);
    vector<int> child(m, 0);
    for (int v = 1; v <= n; v++) if (pe[v] != -1) child[pe[v]] = v;
    int q;
    if (scanf("%d", &q) != 1) return 0;
    string out;
    while (q--) {
        int i;
        if (scanf("%d", &i) != 1) break;
        i--;
        long long ans = 0;
        if (bridge[i]) ans = (long long)sub[child[i]] * (n - sub[child[i]]);
        out += to_string(ans) + "\n";
    }
    fputs(out.c_str(), stdout);
}
