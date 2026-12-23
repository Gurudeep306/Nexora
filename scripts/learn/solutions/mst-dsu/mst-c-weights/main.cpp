#include <bits/stdc++.h>
using namespace std;

vector<int> p;
vector<long long> off;  // weight[v] − weight[parent] (− weight[root] after find)

int find(int a) {
    int r = a;
    long long acc = 0;
    while (p[r] != r) { acc += off[r]; r = p[r]; }
    while (p[a] != a) {
        int nxt = p[a];
        long long old = off[a];
        off[a] = acc; p[a] = r;
        acc -= old;
        a = nxt;
    }
    return r;
}

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    p.resize(n + 1);
    off.assign(n + 1, 0);
    iota(p.begin(), p.end(), 0);
    string out;
    char op[4];
    while (q--) {
        int a, b;
        scanf("%3s %d %d", op, &a, &b);
        if (op[0] == '!') {
            long long w;
            scanf("%lld", &w);
            int ra = find(a), rb = find(b);
            if (ra != rb) { p[rb] = ra; off[rb] = off[a] + w - off[b]; }  // weight[b] − weight[a] = w
        } else {
            out += find(a) == find(b) ? to_string(off[b] - off[a]) : "UNKNOWN";
            out += '\n';
        }
    }
    fputs(out.c_str(), stdout);
}
