#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

vector<int> inorderNodes() {
    vector<int> out, st;
    int cur = 1;
    while (cur || !st.empty()) {
        while (cur) { st.push_back(cur); cur = L[cur]; }
        cur = st.back();
        st.pop_back();
        out.push_back(cur);
        cur = R[cur];
    }
    return out;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    vector<int> ino = inorderNodes();
    for (int i = 1; i < n; i++)
        if (val[ino[i - 1]] >= val[ino[i]]) { cout << "NO\n"; return 0; }
    vector<int> ord, st = {1}, h(n + 1, 0);
    while (!st.empty()) {
        int x = st.back();
        st.pop_back();
        ord.push_back(x);
        if (L[x]) st.push_back(L[x]);
        if (R[x]) st.push_back(R[x]);
    }
    for (int i = n - 1; i >= 0; i--) {  // children before parents
        int x = ord[i];
        int hl = h[L[x]], hr = h[R[x]];
        if (abs(hl - hr) > 1) { cout << "NO\n"; return 0; }
        h[x] = 1 + max(hl, hr);
    }
    cout << "YES\n";
    return 0;
}
