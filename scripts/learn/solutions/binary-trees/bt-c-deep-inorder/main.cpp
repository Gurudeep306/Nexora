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
    vector<int> st;
    string out;
    int cur = 1;
    while (cur || !st.empty()) {
        while (cur) { st.push_back(cur); cur = L[cur]; }   // go left as far as possible
        cur = st.back(); st.pop_back();
        out += to_string(val[cur]) + ' ';                   // its left side is done
        cur = R[cur];                                       // then the right subtree
    }
    out.pop_back();
    cout << out << '\n';
    return 0;
}
