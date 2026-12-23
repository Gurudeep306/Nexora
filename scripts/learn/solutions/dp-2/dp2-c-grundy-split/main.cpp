#include <bits/stdc++.h>
using namespace std;

int main() {
    int k;
    scanf("%d", &k);
    vector<int> piles(k);
    for (auto& x : piles) scanf("%d", &x);
    int N = *max_element(piles.begin(), piles.end());
    vector<int> g(N + 1, 0);
    for (int x = 3; x <= N; x++) {
        vector<char> seen(2 * N + 2, 0);
        for (int a = 1; a < x - a; a++) seen[g[a] ^ g[x - a]] = 1;   // split into a and x − a
        int v = 0;
        while (seen[v]) v++;                                        // mex
        g[x] = v;
    }
    int total = 0;
    for (int p : piles) total ^= g[p];
    puts(total ? "First" : "Second");
}
