#include <bits/stdc++.h>
using namespace std;

int n, k, target;
vector<int> a, bucket;

bool go(int i) {
    if (i == n) return true;                      // all placed, none over: all exactly full
    for (int j = 0; j < k; j++) {
        if (bucket[j] + a[i] > target) continue;
        bool seen = false;                        // same load as an earlier bucket? same situation
        for (int t = 0; t < j; t++) if (bucket[t] == bucket[j]) { seen = true; break; }
        if (seen) continue;
        bucket[j] += a[i];
        if (go(i + 1)) return true;
        bucket[j] -= a[i];
    }
    return false;
}

int main() {
    cin >> n >> k; a.resize(n);
    int total = 0;
    for (auto& x : a) { cin >> x; total += x; }
    sort(a.rbegin(), a.rend());                   // biggest first: dead ends show early
    target = total / k;
    bucket.assign(k, 0);
    bool ok = total % k == 0 && a[0] <= target && go(0);
    cout << (ok ? "YES" : "NO") << "\n";
}
