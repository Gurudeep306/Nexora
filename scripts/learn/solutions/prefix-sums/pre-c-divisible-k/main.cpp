#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    vector<long long> R(n + 1, 0);
    long long p = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        p += x;
        R[i + 1] = ((p % k) + k) % k;               // a remainder in 0..k-1, also for negative p
    }
    sort(R.begin(), R.end());
    long long pairs = 0;
    for (int i = 0, j; i <= n; i = j) {
        for (j = i; j <= n && R[j] == R[i]; j++) {}
        long long c = j - i;
        pairs += c * (c - 1) / 2;
    }
    cout << pairs << '\n';
}
