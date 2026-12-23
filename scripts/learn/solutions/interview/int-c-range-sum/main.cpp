#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) { long long x; cin >> x; pre[i + 1] = pre[i] + x; }
    int q; cin >> q;
    string out;
    while (q--) {
        int l, r; cin >> l >> r;
        out += to_string(pre[r + 1] - pre[l]);   // overs l..r
        out += '\n';
    }
    cout << out;
}
