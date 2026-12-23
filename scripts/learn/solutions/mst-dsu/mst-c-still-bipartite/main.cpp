#include <bits/stdc++.h>
using namespace std;

vector<int> p, x;  // x: colour relative to the parent (to the root after find)

int find(int a) {
    int r = a, acc = 0;
    while (p[r] != r) { acc ^= x[r]; r = p[r]; }
    while (p[a] != a) {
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
    string out(m, '0');
    bool ok = true;
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        if (ok) {
            int ru = find(u), rv = find(v);
            if (ru == rv) {
                if (x[u] == x[v]) ok = false;  // an odd cycle: no split from now on
            } else {
                p[ru] = rv;
                x[ru] = x[u] ^ x[v] ^ 1;
            }
        }
        out[i] = ok ? '1' : '0';
    }
    puts(out.c_str());
}
