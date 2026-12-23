#include <bits/stdc++.h>
using namespace std;

vector<int> parent_, sz;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

void unite(int a, int b) {
    a = find(a), b = find(b);
    if (a == b) return;
    if (sz[a] < sz[b]) swap(a, b);
    parent_[b] = a;
    sz[a] += sz[b];
}

int main() {
    int n;
    scanf("%d", &n);
    parent_.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(parent_.begin(), parent_.end(), 0);
    unordered_map<long long, int> owner;
    owner.reserve(1 << 19);
    for (int p = 1; p <= n; p++) {
        int k;
        scanf("%d", &k);
        while (k--) {
            long long x;
            scanf("%lld", &x);
            auto it = owner.find(x);
            if (it != owner.end()) unite(it->second, p);
            else owner[x] = p;
        }
    }
    vector<int> sizes;
    for (int r = 1; r <= n; r++) if (find(r) == r) sizes.push_back(sz[r]);
    sort(sizes.rbegin(), sizes.rend());
    printf("%d\n", (int)sizes.size());
    for (size_t i = 0; i < sizes.size(); i++) printf(i ? " %d" : "%d", sizes[i]);
    printf("\n");
}
