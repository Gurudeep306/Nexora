#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    for (int i = 1; i < n; i++) {                      // insertion sort: at most k shifts per key
        long long key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
    }
    string out;
    for (int i = 0; i < n; i++) { out += to_string(a[i]); out += (i + 1 < n ? ' ' : '\n'); }
    cout << out;
}
