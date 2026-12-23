#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    unordered_map<long long, long long> seen;
    seen.reserve(2 * n);
    long long pairs = 0;
    for (int i = 0; i < n; i++) {
        long long a;
        cin >> a;
        long long r = a % k;
        auto it = seen.find((k - r) % k);
        if (it != seen.end()) pairs += it->second;
        seen[r]++;
    }
    cout << pairs << '\n';
}
