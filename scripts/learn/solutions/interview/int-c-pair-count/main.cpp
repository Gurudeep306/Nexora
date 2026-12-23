#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; long long T;
    if (!(cin >> n >> T)) return 0;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    sort(a.begin(), a.end());
    int i = 0, j = n - 1;
    long long cnt = 0;
    while (i < j) {
        if (a[i] + a[j] <= T) { cnt += j - i; i++; }   // a[i] fits with all of a[i+1..j]
        else j--;                                      // a[j] fits with nobody left
    }
    cout << cnt << "\n";
}
