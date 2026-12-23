#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    int i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;            // the decreasing tail starts at i+1
    if (i >= 0) {
        int j = n - 1;
        while (a[j] <= a[i]) j--;                      // the smallest larger value in the tail
        swap(a[i], a[j]);
    }
    reverse(a.begin() + i + 1, a.end());               // the tail's smallest arrangement
    for (int t = 0; t < n; t++) cout << a[t] << (t + 1 < n ? ' ' : '\n');
}
