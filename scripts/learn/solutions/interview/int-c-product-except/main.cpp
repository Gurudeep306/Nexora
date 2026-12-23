#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const long long M = 1000000007LL;
    int n;
    cin >> n;
    vector<long long> a(n), out(n);
    for (auto& x : a) { cin >> x; x = ((x % M) + M) % M; }   // into [0, M)
    long long pre = 1;
    for (int i = 0; i < n; i++) { out[i] = pre; pre = pre * a[i] % M; }   // product to the left
    long long suf = 1;
    for (int i = n - 1; i >= 0; i--) { out[i] = out[i] * suf % M; suf = suf * a[i] % M; }   // times the right
    for (int i = 0; i < n; i++) cout << out[i] << (i + 1 < n ? ' ' : '\n');
}
