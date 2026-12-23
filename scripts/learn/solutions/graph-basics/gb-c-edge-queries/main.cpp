#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long n;
    int m;
    cin >> n >> m;
    auto key = [](long long u, long long v) {
        if (u > v) swap(u, v);
        return (u << 31) | v;  // one 64-bit key per unordered pair
    };
    vector<long long> keys(m);
    for (int i = 0; i < m; i++) {
        long long u, v;
        cin >> u >> v;
        keys[i] = key(u, v);
    }
    sort(keys.begin(), keys.end());
    int q;
    cin >> q;
    string out;
    while (q--) {
        long long u, v;
        cin >> u >> v;
        out += binary_search(keys.begin(), keys.end(), key(u, v)) ? "YES\n" : "NO\n";
    }
    cout << out;
    return 0;
}
