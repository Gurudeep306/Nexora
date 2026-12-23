#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> key(n);
    vector<int> L(n, -1), R(n, -1);
    for (int i = 0; i < n; i++) {
        cin >> key[i];
        if (i == 0) continue;
        int cur = 0;                                  // walk down from the root to insert
        while (true) {
            int &next = key[i] < key[cur] ? L[cur] : R[cur];
            if (next < 0) { next = i; break; }
            cur = next;
        }
    }
    vector<int> st;
    auto pushLeft = [&](int x) { while (x >= 0) { st.push_back(x); x = L[x]; } };
    pushLeft(0);
    int q; cin >> q;
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "hasNext") { out += st.empty() ? "false\n" : "true\n"; continue; }
        if (st.empty()) { out += "NONE\n"; continue; }
        int x = st.back(); st.pop_back();
        out += to_string(key[x]) + "\n";
        pushLeft(R[x]);                               // the right subtree comes next
    }
    cout << out;
}
