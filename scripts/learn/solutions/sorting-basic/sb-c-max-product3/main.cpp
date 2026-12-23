#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    long long top = a[n - 1] * a[n - 2] * a[n - 3];
    long long twoNeg = a[0] * a[1] * a[n - 1];       // two negatives make a positive
    cout << max(top, twoNeg) << '\n';
}
