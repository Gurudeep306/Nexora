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

long long lo, hi;

int trim(int x) {
    while (x >= 0 && (key[x] < lo || key[x] > hi)) x = key[x] < lo ? R[x] : L[x];
    if (x < 0) return -1;
    L[x] = trim(L[x]);
    R[x] = trim(R[x]);
    return x;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    key.resize(n);
    for (auto &k : key) cin >> k;
    build();
    cin >> lo >> hi;
    int root = trim(0);
    if (root < 0) { cout << "EMPTY\n"; return 0; }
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
    cout << out << '\n';
    return 0;
}
