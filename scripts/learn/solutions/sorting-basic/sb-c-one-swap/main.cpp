#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    vector<long long> b = a;
    sort(b.begin(), b.end());
    int diff = 0;
    for (int i = 0; i < n; i++) if (a[i] != b[i]) diff++;
    cout << (diff == 0 || diff == 2 ? "YES" : "NO") << '\n';
}
