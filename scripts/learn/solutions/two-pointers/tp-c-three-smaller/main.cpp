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
    long long cnt = 0;
    for (int i = 0; i + 2 < n; i++) {
        int lo = i + 1, hi = n - 1;
        while (lo < hi) {
            if (a[i] + a[lo] + a[hi] < T) { cnt += hi - lo; lo++; }   // a block of pairs at once
            else hi--;
        }
    }
    cout << cnt << '\n';
}
