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

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    key.resize(n);
    for (auto &k : key) cin >> k;
    build();
    int q;
    cin >> q;
    string out;
    vector<int> st;
    while (q--) {
        long long lo, hi, sum = 0;
        cin >> lo >> hi;
        st.assign(1, 0);
        while (!st.empty()) {
            int x = st.back();
            st.pop_back();
            if (key[x] < lo) { if (R[x] >= 0) st.push_back(R[x]); }
            else if (key[x] > hi) { if (L[x] >= 0) st.push_back(L[x]); }
            else {
                sum += key[x];
                if (L[x] >= 0) st.push_back(L[x]);
                if (R[x] >= 0) st.push_back(R[x]);
            }
        }
        out += to_string(sum) + '\n';
    }
    cout << out;
    return 0;
}
