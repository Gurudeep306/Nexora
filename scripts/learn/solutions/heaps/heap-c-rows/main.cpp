#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    for (long long start = 0, w = 1; start < n; start += w, w *= 2) {   // row widths 1, 2, 4, …
        for (long long i = start; i < min<long long>(n, start + w); i++)
            cout << (i > start ? " " : "") << a[i];
        cout << "\n";
    }
}
