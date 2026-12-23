#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> P(n + 1, 0);
    for (int i = 0; i < n; i++) { long long x; cin >> x; P[i + 1] = P[i] + x; }
    sort(P.begin(), P.end());
    long long pairs = 0;
    for (int i = 0, j; i <= n; i = j) {
        for (j = i; j <= n && P[j] == P[i]; j++) {}
        long long c = j - i;                           // a group of c equal prefix sums
        pairs += c * (c - 1) / 2;
    }
    cout << pairs << '\n';
}
