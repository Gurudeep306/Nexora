#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n), out(n);
    for (auto &x : a) cin >> x;
    int lo = 0, hi = n - 1;
    for (int k = n - 1; k >= 0; k--) {                    // fill from the back
        if (llabs(a[lo]) > llabs(a[hi])) { out[k] = a[lo] * a[lo]; lo++; }
        else { out[k] = a[hi] * a[hi]; hi--; }            // the bigger end square goes last
    }
    for (int i = 0; i < n; i++) cout << out[i] << (i + 1 < n ? ' ' : '\n');
}
