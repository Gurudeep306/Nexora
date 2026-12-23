#include <bits/stdc++.h>
using namespace std;

vector<int> parent_;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

int main() {
    int n, m, q;
    scanf("%d %d", &n, &m);
    vector<array<int, 3>> e(m);
    for (auto &x : e) scanf("%d %d %d", &x[1], &x[2], &x[0]);
    sort(e.begin(), e.end());
    scanf("%d", &q);
    vector<int> A(q), B(q), L(q), order(q);
    for (int i = 0; i < q; i++) scanf("%d %d %d", &A[i], &B[i], &L[i]);
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int a, int b) { return L[a] < L[b]; });
    parent_.resize(n + 1);
    iota(parent_.begin(), parent_.end(), 0);
    string ans(q, '0');
    int j = 0;
    for (int i : order) {  // smallest limit first
        while (j < m && e[j][0] < L[i]) {  // add every road lighter than L
            int x = find(e[j][1]), y = find(e[j][2]);
            if (x != y) parent_[x] = y;
            j++;
        }
        if (find(A[i]) == find(B[i])) ans[i] = '1';
    }
    puts(ans.c_str());
}
