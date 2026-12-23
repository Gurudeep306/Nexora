#include <bits/stdc++.h>
using namespace std;
int n, p = 0;
vector<long long> pre, ino, out;
unordered_map<long long, int> where;

void build(int lo, int hi) {
    if (lo > hi) return;
    long long root = pre[p++];
    int m = where[root];
    build(lo, m - 1);
    build(m + 1, hi);
    out.push_back(root);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    pre.resize(n);
    ino.resize(n);
    for (auto &v : pre) cin >> v;
    for (auto &v : ino) cin >> v;
    where.reserve(2 * n);
    for (int i = 0; i < n; i++) where[ino[i]] = i;
    build(0, n - 1);
    for (int i = 0; i < n; i++) cout << out[i] << (i + 1 < n ? ' ' : '\n');
    return 0;
}
