#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> X(n + 1, 0);
    for (int i = 0; i < n; i++) { int x; cin >> x; X[i + 1] = X[i] ^ x; }
    string out;
    while (q--) {
        int l, r;
        cin >> l >> r;
        out += to_string(X[r + 1] ^ X[l]);          // the prefix before l cancels
        out += '\n';
    }
    cout << out;
}
