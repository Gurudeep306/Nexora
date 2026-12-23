#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    long long take = 0, skip = 0;          // best with this stall run / skipped
    for (int i = 0; i < n; i++) {
        long long x; cin >> x;
        long long t = skip + x;            // running it: the previous was skipped
        skip = max(take, skip);
        take = t;
    }
    cout << max(take, skip) << "\n";
}
