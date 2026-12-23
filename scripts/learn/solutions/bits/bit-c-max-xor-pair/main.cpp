#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> a(n);
    for (int &v : a) scanf("%d", &v);
    vector<array<int, 2>> nxt(1, {0, 0});      // node 0 is the root; 0 also means "no child"
    for (int v : a) {
        int cur = 0;
        for (int b = 29; b >= 0; b--) {
            int bit = v >> b & 1;
            if (!nxt[cur][bit]) { nxt[cur][bit] = nxt.size(); nxt.push_back({0, 0}); }
            cur = nxt[cur][bit];
        }
    }
    int best = 0;
    for (int v : a) {
        int cur = 0, x = 0;
        for (int b = 29; b >= 0; b--) {
            int want = (v >> b & 1) ^ 1;        // the opposite bit makes this XOR bit 1
            if (nxt[cur][want]) { x |= 1 << b; cur = nxt[cur][want]; }
            else cur = nxt[cur][want ^ 1];
        }
        best = max(best, x);
    }
    printf("%d\n", best);
}
