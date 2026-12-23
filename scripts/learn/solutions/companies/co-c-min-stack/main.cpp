#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int q; cin >> q;
    vector<long long> st, mins;                       // mins[i] = min of st[0..i]
    string out, op;
    while (q--) {
        cin >> op;
        if (op == "push") {
            long long x; cin >> x;
            st.push_back(x);
            mins.push_back(mins.empty() ? x : min(x, mins.back()));
        } else if (op == "pop") { st.pop_back(); mins.pop_back(); }
        else out += to_string(mins.back()) + "\n";    // the minimum stored with the top
    }
    cout << out;
}
