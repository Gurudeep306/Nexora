#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long pivot = a[n - 1];
    int i = 0;                                       // a[0..i-1] < pivot
    for (int j = 0; j < n - 1; j++)
        if (a[j] < pivot) swap(a[i++], a[j]);
    swap(a[i], a[n - 1]);
    string s = to_string(i) + "\n";
    for (int k = 0; k < n; k++) { s += to_string(a[k]); s += (k + 1 < n ? ' ' : '\n'); }
    cout << s;
}
