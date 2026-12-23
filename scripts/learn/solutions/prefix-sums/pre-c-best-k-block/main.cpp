#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> P(n + 1, 0);
    for (int i = 0; i < n; i++) { long long x; cin >> x; P[i + 1] = P[i] + x; }
    long long best = LLONG_MIN;
    for (int i = 0; i + k <= n; i++) best = max(best, P[i + k] - P[i]);   // block a[i..i+k-1]
    cout << best << '\n';
}
