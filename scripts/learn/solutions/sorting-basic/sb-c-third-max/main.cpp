#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.rbegin(), a.rend());
    int distinct = 1;
    for (int i = 1; i < n; i++) {
        if (a[i] != a[i - 1] && ++distinct == 3) { cout << a[i] << '\n'; return 0; }
    }
    cout << a[0] << '\n';
}
