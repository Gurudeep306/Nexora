#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<int> eu(m), ev(m);
    for (int i = 0; i < m; i++) cin >> eu[i] >> ev[i];
    vector<int> pos(n + 1);
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        pos[x] = i; // where task x sits in the order
    }
    for (int i = 0; i < m; i++) {
        if (pos[eu[i]] >= pos[ev[i]]) { // this arrow points backwards
            cout << "NO\n";
            return 0;
        }
    }
    cout << "YES\n";
}
