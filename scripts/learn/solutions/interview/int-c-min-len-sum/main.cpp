#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long S; cin >> n >> S;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    long long tot = 0;
    int left = 0, best = n + 1;
    for (int r = 0; r < n; r++) {
        tot += a[r];                          // widen on the right
        while (tot >= S) {                    // still enough: try narrower
            best = min(best, r - left + 1);
            tot -= a[left++];
        }
    }
    cout << (best <= n ? best : 0) << "\n";
}
