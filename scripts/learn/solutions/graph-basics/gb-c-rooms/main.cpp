#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<vector<int>> keys(n);
    for (int i = 0; i < n; i++) {
        int k;
        cin >> k;
        keys[i].resize(k);  // key v in room i: arrow i -> v
        for (auto &v : keys[i]) cin >> v;
    }
    vector<char> opened(n, 0);
    vector<int> st = {0};
    opened[0] = 1;
    int count = 1;
    while (!st.empty()) {
        int u = st.back();
        st.pop_back();
        for (int v : keys[u])
            if (!opened[v]) { opened[v] = 1; count++; st.push_back(v); }
    }
    cout << (count == n ? "YES" : "NO") << '\n';
    return 0;
}
