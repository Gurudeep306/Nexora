#include <bits/stdc++.h>
using namespace std;

int cnt = 0;
vector<long long> key;
vector<int> L, R, H;

int h(int x) { return x < 0 ? 0 : H[x]; }
void upd(int x) { H[x] = 1 + max(h(L[x]), h(R[x])); }

int rotRight(int y) {
    int x = L[y];
    L[y] = R[x];
    R[x] = y;
    upd(y);
    upd(x);
    return x;
}

int rotLeft(int x) {
    int y = R[x];
    R[x] = L[y];
    L[y] = x;
    upd(x);
    upd(y);
    return y;
}

int insert(int x, long long k) {
    if (x < 0) {
        key[cnt] = k;
        L[cnt] = R[cnt] = -1;
        H[cnt] = 1;
        return cnt++;
    }
    if (k < key[x]) L[x] = insert(L[x], k);
    else R[x] = insert(R[x], k);
    upd(x);
    int bal = h(L[x]) - h(R[x]);
    if (bal > 1) {
        if (k > key[L[x]]) L[x] = rotLeft(L[x]);  // left-right: first make it a straight line
        return rotRight(x);
    }
    if (bal < -1) {
        if (k < key[R[x]]) R[x] = rotRight(R[x]);  // right-left
        return rotLeft(x);
    }
    return x;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    key.resize(n);
    L.resize(n);
    R.resize(n);
    H.resize(n);
    int root = -1;
    for (int i = 0; i < n; i++) {
        long long k;
        cin >> k;
        root = insert(root, k);
    }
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
    cout << H[root] << '\n' << out << '\n';
    return 0;
}
