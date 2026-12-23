#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    nth_element(a.begin(), a.begin() + (k - 1), a.end());   // or sort, then a[k - 1]
    cout << a[k - 1] << '\n';
}
