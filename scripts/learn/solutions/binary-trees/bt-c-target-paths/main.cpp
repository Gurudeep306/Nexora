#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

vector<long long> path;
vector<vector<long long>> found;

void walk(int x, long long rest) {
    path.push_back(val[x]);
    rest -= val[x];
    if (L[x] == 0 && R[x] == 0 && rest == 0) found.push_back(path);
    if (L[x]) walk(L[x], rest);
    if (R[x]) walk(R[x], rest);
    path.pop_back();
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    long long k;
    cin >> k;
    walk(1, k);
    cout << found.size() << '\n';
    for (auto &p : found)
        for (size_t i = 0; i < p.size(); i++) cout << p[i] << (i + 1 < p.size() ? ' ' : '\n');
    return 0;
}
