#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long k; cin >> n >> k;
    unordered_map<long long, long long> seen;
    seen.reserve(2 * n);
    seen[0] = 1;                       // the empty start
    long long P = 0, cnt = 0;
    for (int i = 0; i < n; i++) {
        long long x; cin >> x;
        P += x;
        auto it = seen.find(P - k);    // earlier totals that leave exactly k
        if (it != seen.end()) cnt += it->second;
        seen[P]++;
    }
    cout << cnt << "\n";
}
