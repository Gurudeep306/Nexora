#include <bits/stdc++.h>
using namespace std;

// Tarjan, iterative: comp[v] = group number, numbered in the order groups close
// (so an arrow between groups always goes from a higher number to a lower one).
int sccLabels(int n, const vector<int>& start, const vector<int>& to, vector<int>& comp) {
    vector<int> disc(n + 1, 0), low(n + 1, 0), it(n + 1, 0), st, cs;
    vector<char> on(n + 1, 0);
    comp.assign(n + 1, -1);
    int timer = 0, k = 0;
    for (int s = 1; s <= n; s++) {
        if (disc[s]) continue;
        disc[s] = low[s] = ++timer; it[s] = start[s];
        st.push_back(s); on[s] = 1; cs.push_back(s);
        while (!cs.empty()) {
            int u = cs.back();
            if (it[u] < start[u + 1]) {
                int v = to[it[u]++];
                if (!disc[v]) {
                    disc[v] = low[v] = ++timer; it[v] = start[v];
                    st.push_back(v); on[v] = 1; cs.push_back(v);
                } else if (on[v]) low[u] = min(low[u], disc[v]);
            } else {
                cs.pop_back();
                if (!cs.empty()) low[cs.back()] = min(low[cs.back()], low[u]);
                if (low[u] == disc[u]) {
                    int x;
                    do { x = st.back(); st.pop_back(); on[x] = 0; comp[x] = k; } while (x != u);
                    k++;
                }
            }
        }
    }
    return k;
}

// Arrows u → v as a compressed list: the targets of u are to[start[u] .. start[u+1]-1].
void buildCsr(int n, const vector<int>& eu, const vector<int>& ev, vector<int>& start, vector<int>& to) {
    start.assign(n + 2, 0);
    for (int u : eu) start[u + 1]++;
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    vector<int> fill(start.begin(), start.end());
    to.assign(eu.size(), 0);
    for (size_t i = 0; i < eu.size(); i++) to[fill[eu[i]]++] = ev[i];
}

int main() {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    vector<int> eu(m), ev(m);
    for (int i = 0; i < m; i++) if (scanf("%d %d", &eu[i], &ev[i]) != 2) return 0;
    vector<int> start, to, comp;
    buildCsr(n, eu, ev, start, to);
    int k = sccLabels(n, start, to, comp);
    if (k == 1) { puts("0"); return 0; }
    vector<char> hasIn(k, 0), hasOut(k, 0);
    for (int i = 0; i < m; i++)
        if (comp[eu[i]] != comp[ev[i]]) { hasOut[comp[eu[i]]] = 1; hasIn[comp[ev[i]]] = 1; }
    int src = 0, snk = 0;
    for (int c = 0; c < k; c++) { src += !hasIn[c]; snk += !hasOut[c]; }
    printf("%d\n", max(src, snk));
}
