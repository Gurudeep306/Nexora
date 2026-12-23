#include <bits/stdc++.h>
using namespace std;

vector<int> p, x;  // x: parity relative to the parent (to the root after find)

int find(int a) {
    int r = a, acc = 0;
    while (p[r] != r) { acc ^= x[r]; r = p[r]; }
    while (p[a] != a) {  // point the path at the root, with parities to the root
        int nxt = p[a], old = x[a];
        x[a] = acc; p[a] = r;
        acc ^= old;
        a = nxt;
    }
    return r;
}

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    p.resize(n + 1);
    x.assign(n + 1, 0);
    iota(p.begin(), p.end(), 0);
    int ans = m;
    char word[8];
    for (int i = 0; i < m; i++) {
        int a, b;
        scanf("%d %d %7s", &a, &b, word);
        a--;
        int w = word[0] == 'e' ? 0 : 1;
        int ra = find(a), rb = find(b);
        if (ra == rb) {
            if ((x[a] ^ x[b]) != w) { ans = i; break; }
        } else {
            p[ra] = rb;
            x[ra] = x[a] ^ x[b] ^ w;
        }
    }
    printf("%d\n", ans);
}
