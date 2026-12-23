#include <bits/stdc++.h>
using namespace std;

int main() {
    int m;
    scanf("%d", &m);
    vector<int> mv(m);
    for (auto& x : mv) scanf("%d", &x);
    int k;
    scanf("%d", &k);
    vector<int> piles(k);
    for (auto& x : piles) scanf("%d", &x);
    int N = *max_element(piles.begin(), piles.end());
    vector<int> g(N + 1, 0);
    for (int x = 1; x <= N; x++) {
        bool seen[16] = {};
        for (int s : mv) if (s <= x && g[x - s] < 16) seen[g[x - s]] = true;
        int v = 0;
        while (seen[v]) v++;                           // mex: smallest value no move reaches
        g[x] = v;
    }
    int x = 0;
    for (int p : piles) x ^= g[p];
    puts(x ? "First" : "Second");
}
