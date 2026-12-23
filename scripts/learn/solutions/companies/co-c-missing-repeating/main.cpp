#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<int> cnt(n + 1, 0);
    for (int i = 0; i < n; i++) { int x; cin >> x; cnt[x]++; }
    int rep = 0, miss = 0;
    for (int x = 1; x <= n; x++) {
        if (cnt[x] == 2) rep = x;        // seen twice
        if (cnt[x] == 0) miss = x;       // never seen
    }
    cout << rep << " " << miss << "\n";
}
