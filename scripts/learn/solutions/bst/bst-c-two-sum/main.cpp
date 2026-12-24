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
    vector<long long> a = inorderKeys();
    int q;
    cin >> q;
    string out;
    while (q--) {
        long long x;
        cin >> x;
        int i = 0, j = n - 1;
        bool ok = false;
        while (i < j) {
            long long s = a[i] + a[j];
            if (s == x) { ok = true; break; }
            if (s < x) i++; else j--;
        }
        out += ok ? "YES\n" : "NO\n";
    }
    cout << out;
    return 0;
}
