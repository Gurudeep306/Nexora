#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end(), [](long long x, long long y) {
        bool ox = x % 2 != 0, oy = y % 2 != 0;      // -3 % 2 == -1, so test != 0
        if (ox != oy) return !ox;                    // evens first
        return ox ? x > y : x < y;                   // odds down, evens up
    });
    for (int i = 0; i < n; i++) cout << a[i] << (i + 1 < n ? ' ' : '\n');
}
