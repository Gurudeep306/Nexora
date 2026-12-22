#include <bits/stdc++.h>
using namespace std;
int n;
vector<long long> pre, post, out;
unordered_map<long long, int> where;

void build(int a, int b, int c) {
    if (a > b) return;
    if (a == b) { out.push_back(pre[a]); return; }
    int k = where[pre[a + 1]] - c + 1;
    build(a + 1, a + k, c);
    out.push_back(pre[a]);
    build(a + k + 1, b, c + k);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    pre.resize(n);
    post.resize(n);
    for (auto &v : pre) cin >> v;
    for (auto &v : post) cin >> v;
    where.reserve(2 * n);
    for (int i = 0; i < n; i++) where[post[i]] = i;
    build(0, n - 1, 0);
    for (int i = 0; i < n; i++) cout << out[i] << (i + 1 < n ? ' ' : '\n');
    return 0;
}
