#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    k %= n;
    reverse(a.begin(), a.end());                     // last k values come to the front, backwards
    reverse(a.begin(), a.begin() + k);
    reverse(a.begin() + k, a.end());
    string out;
    for (int i = 0; i < n; i++) { out += to_string(a[i]); out += (i + 1 < n ? ' ' : '\n'); }
    cout << out;
}
