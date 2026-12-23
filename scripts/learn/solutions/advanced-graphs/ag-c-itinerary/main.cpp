#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    vector<pair<int,int>> e(m);
    vector<int> outd(n + 1, 0), ind(n + 1, 0);
    for (auto& [u, v] : e) { if (scanf("%d %d", &u, &v) != 2) return 0; outd[u]++; ind[v]++; }
    sort(e.begin(), e.end());                       // each stop's tickets, smallest first
    int start = -1, plus = 0, minus = 0;
    for (int v = 1; v <= n; v++) {
        int d = outd[v] - ind[v];
        if (d == 1) { plus++; start = v; }
        else if (d == -1) minus++;
        else if (d != 0) { puts("IMPOSSIBLE"); return 0; }
    }
    if (plus > 1 || plus != minus) { puts("IMPOSSIBLE"); return 0; }
    if (start == -1) start = e[0].first;           // the smallest stop with a ticket
    vector<int> first(n + 2, 0), ptr(n + 2);
    for (auto& [u, v] : e) first[u + 1]++;
    for (int v = 1; v <= n + 1; v++) first[v] += first[v - 1];
    for (int v = 0; v <= n + 1; v++) ptr[v] = first[v];
    vector<int> st = {start}, path;
    while (!st.empty()) {
        int u = st.back();
        if (ptr[u] < first[u + 1]) st.push_back(e[ptr[u]++].second);
        else { path.push_back(u); st.pop_back(); }
    }
    if ((int)path.size() != m + 1) { puts("IMPOSSIBLE"); return 0; }
    string out;
    for (int i = m; i >= 0; i--) { out += to_string(path[i]); out += i ? ' ' : '\n'; }
    fputs(out.c_str(), stdout);
}
