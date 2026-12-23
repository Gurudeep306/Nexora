#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_set<long long> seen;
    seen.reserve(2 * n);
    bool dup = false;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        if (!seen.insert(x).second) dup = true;   // insert fails: x was already there
    }
    cout << (dup ? "YES" : "NO") << '\n';
}
