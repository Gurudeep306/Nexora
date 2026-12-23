#include <bits/stdc++.h>
using namespace std;

vector<int> parent_, sz;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    parent_.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(parent_.begin(), parent_.end(), 0);
    string out;
    while (q--) {
        int k, a;
        scanf("%d %d", &k, &a);
        if (k == 1) {
            int b;
            scanf("%d", &b);
            int ra = find(a), rb = find(b);
            if (ra != rb) {
                if (sz[ra] < sz[rb]) swap(ra, rb);
                parent_[rb] = ra;
                sz[ra] += sz[rb];
            }
        } else {
            out += to_string(sz[find(a)]);
            out += '\n';
        }
    }
    fputs(out.c_str(), stdout);
}
