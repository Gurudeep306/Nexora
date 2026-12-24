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
    // a children-first order: reversed (node, right, left) preorder
    vector<int> ord, st = {1};
    while (!st.empty()) {
        int x = st.back();
        st.pop_back();
        ord.push_back(x);
        if (L[x]) st.push_back(L[x]);
        if (R[x]) st.push_back(R[x]);
    }
    reverse(ord.begin(), ord.end());
    vector<char> ok(n + 1);
    vector<int> sz(n + 1);
    vector<long long> mn(n + 1), mx(n + 1);
    int best = 0;
    for (int x : ord) {
        int l = L[x], r = R[x];
        ok[x] = (!l || (ok[l] && mx[l] < val[x])) && (!r || (ok[r] && mn[r] > val[x]));
        sz[x] = 1 + (l ? sz[l] : 0) + (r ? sz[r] : 0);
        mn[x] = l ? min(mn[l], val[x]) : val[x];
        mx[x] = r ? max(mx[r], val[x]) : val[x];
        if (ok[x]) best = max(best, sz[x]);
    }
    cout << best << '\n';
    return 0;
}
