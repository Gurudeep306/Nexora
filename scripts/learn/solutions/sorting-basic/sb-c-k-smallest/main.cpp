#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    partial_sort(a.begin(), a.begin() + k, a.end());   // sorts only the first k
    for (int i = 0; i < k; i++) cout << a[i] << (i + 1 < k ? ' ' : '\n');
}
