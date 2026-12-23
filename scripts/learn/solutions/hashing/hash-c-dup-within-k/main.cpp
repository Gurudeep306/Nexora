#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    unordered_map<long long, int> last;
    last.reserve(2 * n);
    bool ok = false;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        auto it = last.find(x);
        if (it != last.end() && i - it->second <= k) ok = true;
        last[x] = i;                       // keep the most recent position
    }
    cout << (ok ? "YES" : "NO") << '\n';
}
