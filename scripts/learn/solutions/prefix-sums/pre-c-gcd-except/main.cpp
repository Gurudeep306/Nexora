#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n), pre(n + 1, 0);           // gcd(0, x) = x, so 0 stands for "nothing"
    for (int i = 0; i < n; i++) { cin >> a[i]; pre[i + 1] = gcd(pre[i], a[i]); }
    vector<long long> ans(n);
    long long suf = 0;
    for (int i = n - 1; i >= 0; i--) {
        ans[i] = gcd(pre[i], suf);                   // left of i combined with right of i
        suf = gcd(suf, a[i]);
    }
    string out;
    for (int i = 0; i < n; i++) { out += to_string(ans[i]); out += (i + 1 < n ? ' ' : '\n'); }
    cout << out;
}
