#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> P(n + 1, 0);
    for (int i = 0; i < n; i++) { long long x; cin >> x; P[i + 1] = P[i] + x; }
    sort(P.begin(), P.end());                          // equal prefix sums become neighbours
    bool found = adjacent_find(P.begin(), P.end()) != P.end();
    cout << (found ? "YES" : "NO") << '\n';
}
