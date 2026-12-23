#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> P(n + 1, 0);
    for (int i = 0; i < n; i++) { long long x; cin >> x; P[i + 1] = P[i] + x; }
    long long total = P[n];
    if (total % 3 != 0) { cout << 0 << '\n'; return 0; }
    long long t = total / 3, firsts = 0, ways = 0;
    for (int j = 2; j < n; j++) {
        if (P[j - 1] == t) firsts++;            // first cut i = j - 1 becomes usable
        if (P[j] == 2 * t) ways += firsts;      // second cut at j
    }
    cout << ways << '\n';
}
