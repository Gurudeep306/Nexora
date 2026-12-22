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

int root = 0;

void eraseKey(long long x) {
    int z = root, pz = -1;
    while (key[z] != x) { pz = z; z = x < key[z] ? L[z] : R[z]; }
    if (L[z] >= 0 && R[z] >= 0) {
        int s = R[z], ps = z;  // successor: right once, then left all the way
        while (L[s] >= 0) { ps = s; s = L[s]; }
        key[z] = key[s];
        if (ps == z) R[z] = R[s]; else L[ps] = R[s];
        return;
    }
    int c = L[z] >= 0 ? L[z] : R[z];
    if (pz < 0) root = c;
    else if (L[pz] == z) L[pz] = c;
    else R[pz] = c;
}

string preorder() {
    if (root < 0) return "EMPTY";
    vector<int> st = {root};
    string out;
    while (!st.empty()) {
        int x = st.back();
        st.pop_back();
        if (!out.empty()) out += ' ';
        out += to_string(key[x]);
        if (R[x] >= 0) st.push_back(R[x]);
        if (L[x] >= 0) st.push_back(L[x]);
    }
    return out;
}

int height() {
    if (root < 0) return 0;
    int best = 0;
    vector<pair<int, int>> st = {{root, 1}};
    while (!st.empty()) {
        auto [x, d] = st.back();
        st.pop_back();
        best = max(best, d);
        if (L[x] >= 0) st.push_back({L[x], d + 1});
        if (R[x] >= 0) st.push_back({R[x], d + 1});
    }
    return best;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    key.resize(n);
    for (auto &k : key) cin >> k;
    build();
    int q;
    cin >> q;
    while (q--) {
        long long x;
        cin >> x;
        eraseKey(x);
    }
    cout << height() << '\n' << preorder() << '\n';
    return 0;
}
