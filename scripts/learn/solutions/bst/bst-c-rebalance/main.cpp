#include <bits/stdc++.h>
using namespace std;

// node i holds key[i]; L[i] and R[i] are its children (-1 = none); node 0 is the root
int n;
vector<long long> key;
vector<int> L, R;

// insert the keys in input order: walk down, hang the new node on the free side
void build() {
    L.assign(n, -1);
    R.assign(n, -1);
    for (int i = 1; i < n; i++) {
        int cur = 0;
        while (true) {
            int &next = key[i] < key[cur] ? L[cur] : R[cur];
            if (next < 0) { next = i; break; }
            cur = next;
        }
    }
}

// inorder of the BST: the keys in increasing order
vector<long long> inorderKeys() {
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
    cin >> n;
    key.resize(n);
    for (auto &k : key) cin >> k;
    build();
    int h0 = 0;
    {
        vector<pair<int, int>> st = {{0, 1}};
        while (!st.empty()) {
            auto [x, d] = st.back();
            st.pop_back();
            h0 = max(h0, d);
            if (L[x] >= 0) st.push_back({L[x], d + 1});
            if (R[x] >= 0) st.push_back({R[x], d + 1});
        }
    }
    vector<long long> a = inorderKeys();
    // rebuild: middle as root; each range remembers its depth
    int h1 = 0;
    string out;
    vector<array<int, 3>> st = {{0, n - 1, 1}};
    while (!st.empty()) {
        auto [lo, hi, d] = st.back();
        st.pop_back();
        if (lo > hi) continue;
        int m = (lo + hi) / 2;
        h1 = max(h1, d);
        if (!out.empty()) out += ' ';
        out += to_string(a[m]);
        st.push_back({m + 1, hi, d + 1});
        st.push_back({lo, m - 1, d + 1});
    }
    cout << h0 << ' ' << h1 << '\n' << out << '\n';
    return 0;
}
