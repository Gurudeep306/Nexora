#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    const long long OFF = 1000000000LL, W = 2000000001LL;
    unordered_map<long long, long long> cnt;
    cnt.reserve(2 * n);
    long long pairs = 0;
    for (int i = 0; i < n; i++) {
        long long x, y;
        cin >> x >> y;
        long long key = (x + OFF) * W + (y + OFF);     // one-to-one: both parts in [0, W)
        pairs += cnt[key]++;
    }
    cout << pairs << '\n';
}
