#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long S;
    cin >> n >> S;
    vector<long long> a(n);
    for (auto &v : a) cin >> v;
    vector<long long> sum(1 << n, 0);
    long long cnt = (S == 0);                                 // the empty subset
    for (int mask = 1; mask < (1 << n); mask++) {
        int low = __builtin_ctz(mask);                        // index of the lowest set bit
        sum[mask] = sum[mask & (mask - 1)] + a[low];          // a smaller subset plus one item
        cnt += sum[mask] == S;
    }
    cout << cnt << "\n";
}
