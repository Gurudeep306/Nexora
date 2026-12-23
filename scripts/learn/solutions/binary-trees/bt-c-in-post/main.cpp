#include <bits/stdc++.h>
using namespace std;
int n, p;
vector<long long> ino, post;
vector<int> lc, rc;  // children by inorder position, -1 = none
unordered_map<long long, int> where;
vector<long long> out;

int build(int lo, int hi) {
    if (lo > hi) return -1;
    int m = where[post[p--]];
    rc[m] = build(m + 1, hi);
    lc[m] = build(lo, m - 1);
    return m;
}

void preorder(int x) {
    if (x < 0) return;
    out.push_back(ino[x]);
    preorder(lc[x]);
    preorder(rc[x]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    ino.resize(n);
    post.resize(n);
    for (auto &v : ino) cin >> v;
    for (auto &v : post) cin >> v;
    where.reserve(2 * n);
    for (int i = 0; i < n; i++) where[ino[i]] = i;
    lc.assign(n, -1);
    rc.assign(n, -1);
    p = n - 1;
    preorder(build(0, n - 1));
    for (int i = 0; i < n; i++) cout << out[i] << (i + 1 < n ? ' ' : '\n');
    return 0;
}
