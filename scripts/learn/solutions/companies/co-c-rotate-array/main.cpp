#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    long long n, k; cin >> n >> k;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    k %= n;                                        // n rotations change nothing
    reverse(a.begin(), a.end());                   // B^R A^R
    reverse(a.begin(), a.begin() + k);             // B A^R
    reverse(a.begin() + k, a.end());               // B A
    for (int i = 0; i < n; i++) cout << a[i] << (i + 1 < n ? ' ' : '\n');
}
