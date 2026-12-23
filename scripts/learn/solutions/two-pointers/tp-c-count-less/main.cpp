#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long T;
    cin >> n >> T;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    int lo = 0, hi = n - 1;
    long long cnt = 0;
    while (lo < hi) {
        if (a[lo] + a[hi] < T) { cnt += hi - lo; lo++; }   // a[lo] works with all of a[lo+1..hi]
        else hi--;
    }
    cout << cnt << '\n';
}
