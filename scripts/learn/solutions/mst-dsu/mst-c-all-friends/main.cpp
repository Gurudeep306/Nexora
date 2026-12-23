#include <bits/stdc++.h>
using namespace std;

vector<int> parent_;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<array<int, 3>> logs(m);
    for (auto &l : logs) scanf("%d %d %d", &l[0], &l[1], &l[2]);
    sort(logs.begin(), logs.end());
    parent_.resize(n + 1);
    iota(parent_.begin(), parent_.end(), 0);
    int groups = n, ans = n == 1 ? 0 : -1;
    if (n > 1)
        for (auto [t, a, b] : logs) {  // replay the log in time order
            int x = find(a), y = find(b);
            if (x == y) continue;
            parent_[x] = y;
            if (--groups == 1) { ans = t; break; }
        }
    printf("%d\n", ans);
}
