#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_set<long long> S;
    S.reserve(2 * n);
    for (int i = 0; i < n; i++) { long long x; cin >> x; S.insert(x); }
    int best = 0;
    for (long long x : S) {
        if (S.count(x - 1)) continue;          // not the start of its run
        int len = 1;
        while (S.count(x + len)) len++;
        best = max(best, len);
    }
    cout << best << '\n';
}
