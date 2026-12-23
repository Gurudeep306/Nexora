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
    long long first = 0, second = 0;
    bool seen = false;
    for (int i = 1; i < n; i++) {
        if (val[ino[i - 1]] > val[ino[i]]) {
            if (!seen) { first = val[ino[i - 1]]; seen = true; }
            second = val[ino[i]];
        }
    }
    cout << min(first, second) << ' ' << max(first, second) << '\n';
    return 0;
}
