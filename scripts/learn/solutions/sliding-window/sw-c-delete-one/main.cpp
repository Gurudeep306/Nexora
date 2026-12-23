#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < n; r++) {
        zeros += a[r] == 0;
        while (zeros > 1) zeros -= a[l++] == 0;
        best = max(best, r - l);                     // window length minus the deleted element
    }
    cout << best << '\n';
}
