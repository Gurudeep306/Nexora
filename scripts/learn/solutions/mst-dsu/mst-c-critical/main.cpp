#include <bits/stdc++.h>
using namespace std;

int n, m;
vector<int> U, V, Wt, order_, parent_;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

// the best cost with edge `skip` left out and edge `force` taken first; -1 if not connected
long long kruskal(int skip, int force) {
    iota(parent_.begin(), parent_.end(), 0);
    long long total = 0;
    int taken = 0;
    if (force >= 0) { parent_[find(U[force])] = find(V[force]); total = Wt[force]; taken = 1; }
    for (int i : order_) {
        if (i == skip || i == force) continue;
        int a = find(U[i]), b = find(V[i]);
        if (a == b) continue;
        parent_[a] = b;
        total += Wt[i];
        taken++;
    }
    return taken == n - 1 ? total : -1;
}

int main() {
    scanf("%d %d", &n, &m);
    U.resize(m); V.resize(m); Wt.resize(m); order_.resize(m); parent_.resize(n + 1);
    for (int i = 0; i < m; i++) scanf("%d %d %d", &U[i], &V[i], &Wt[i]);
    iota(order_.begin(), order_.end(), 0);
    sort(order_.begin(), order_.end(), [](int a, int b) { return Wt[a] < Wt[b]; });
    long long best = kruskal(-1, -1);
    string out;
    for (int i = 0; i < m; i++) {
        if (U[i] == V[i]) { out += 'N'; continue; }
        long long without = kruskal(i, -1);
        if (without < 0 || without > best) out += 'C';
        else if (kruskal(-1, i) == best) out += 'P';
        else out += 'N';
    }
    puts(out.c_str());
}
