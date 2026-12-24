#include <bits/stdc++.h>
using namespace std;

// build a BST by insertion (node 0 is the root) and return its inorder
vector<long long> sortedKeys(const vector<long long> &key) {
    int n = key.size();
    vector<int> L(n, -1), R(n, -1);
    for (int i = 1; i < n; i++) {
        int cur = 0;
        while (true) {
            int &next = key[i] < key[cur] ? L[cur] : R[cur];
            if (next < 0) { next = i; break; }
            cur = next;
        }
    }
    vector<long long> out;
    vector<int> st;
    int cur = 0;
    while (cur >= 0 || !st.empty()) {
        while (cur >= 0) { st.push_back(cur); cur = L[cur]; }
        cur = st.back();
        st.pop_back();
        out.push_back(key[cur]);
        cur = R[cur];
    }
    return out;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    cin >> m;
    vector<long long> b(m);
    for (auto &x : b) cin >> x;
    vector<long long> x = sortedKeys(a), y = sortedKeys(b);
    string out;
    size_t i = 0, j = 0;
    while (i < x.size() || j < y.size()) {
        long long v = (j == y.size() || (i < x.size() && x[i] <= y[j])) ? x[i++] : y[j++];
        if (!out.empty()) out += ' ';
        out += to_string(v);
    }
    cout << out << '\n';
    return 0;
}
