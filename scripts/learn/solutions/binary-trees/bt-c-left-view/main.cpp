#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    vector<int> cur = {1};
    int level = 0;
    vector<long long> seen;
    while (!cur.empty()) {
        level++;
        seen.push_back(val[cur.front()]);
        vector<int> nxt;
        for (int x : cur) {
            if (L[x]) nxt.push_back(L[x]);
            if (R[x]) nxt.push_back(R[x]);
        }
        cur.swap(nxt);
    }
    for (size_t i = 0; i < seen.size(); i++) cout << seen[i] << (i + 1 < seen.size() ? ' ' : '\n');
    return 0;
}
