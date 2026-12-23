#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    bool ok = true;
    for (int i = 1; i < n && ok; i++) if (a[i - 1] > a[i]) ok = false;
    cout << (ok ? "YES" : "NO") << '\n';
}
