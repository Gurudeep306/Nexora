#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> par(n, -1);
    vector<vector<int>> kids(n);
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; kids[par[i]].push_back(i); }
    vector<int> order = {0};
    for (size_t i = 0; i < order.size(); i++) for (int c : kids[order[i]]) order.push_back(c);
    vector<int> d1(n, 0), d2(n, 0), via(n, -1), up(n, 0);
    for (int i = n - 1; i > 0; i--) {                 // the two longest chains down
        int u = order[i], p = par[u], h = d1[u] + 1;
        if (h > d1[p]) d2[p] = d1[p], d1[p] = h, via[p] = u;
        else if (h > d2[p]) d2[p] = h;
    }
    for (int i = 1; i < n; i++) {                     // the longest path that starts upward
        int c = order[i], p = par[c];
        int other = via[p] == c ? d2[p] : d1[p];      // p's best chain that avoids c
        up[c] = 1 + max(up[p], other);
    }
    string out;
    for (int u = 0; u < n; u++) out += (u ? " " : "") + to_string(max(d1[u], up[u]));
    puts(out.c_str());
}
