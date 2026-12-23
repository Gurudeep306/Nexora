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
    long long best = 0; int at = 0;
    while (!cur.empty()) {
        level++;
        long long sum = 0;
        for (int x : cur) sum += val[x];
        if (at == 0 || sum > best) { best = sum; at = level; }
        vector<int> nxt;
        for (int x : cur) {
            if (L[x]) nxt.push_back(L[x]);
            if (R[x]) nxt.push_back(R[x]);
        }
        cur.swap(nxt);
    }
    cout << at << ' ' << best << '\n';
    return 0;
}
