#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> v(n + 1);
    vector<int> L(n + 1), R(n + 1);
    vector<char> red(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        char c;
        cin >> v[i] >> c >> L[i] >> R[i];
        red[i] = c == 'R';
    }
    auto no = [&]() { cout << "NO\n"; };
    if (red[1]) { no(); return 0; }
    // inorder must be strictly increasing
    {
        vector<int> st;
        int cur = 1;
        bool have = false;
        long long prev = 0;
        while (cur || !st.empty()) {
            while (cur) { st.push_back(cur); cur = L[cur]; }
            cur = st.back();
            st.pop_back();
            if (have && prev >= v[cur]) { no(); return 0; }
            prev = v[cur];
            have = true;
            cur = R[cur];
        }
    }
    // children first: reversed (node, right, left) preorder
    vector<int> ord, st = {1};
    while (!st.empty()) {
        int x = st.back();
        st.pop_back();
        ord.push_back(x);
        if (L[x]) st.push_back(L[x]);
        if (R[x]) st.push_back(R[x]);
    }
    vector<int> bh(n + 1, 1);  // bh[0] = 1: a missing child counts as black
    for (int i = n - 1; i >= 0; i--) {
        int x = ord[i];
        if (red[x] && ((L[x] && red[L[x]]) || (R[x] && red[R[x]]))) { no(); return 0; }
        if (bh[L[x]] != bh[R[x]]) { no(); return 0; }
        bh[x] = bh[L[x]] + (red[x] ? 0 : 1);
    }
    cout << "YES\n";
    return 0;
}
