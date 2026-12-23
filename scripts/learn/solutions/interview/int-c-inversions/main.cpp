#include <bits/stdc++.h>
using namespace std;

vector<long long> a, tmp;

long long sortCount(int lo, int hi) {           // sorts a[lo..hi), returns inversions inside
    if (hi - lo < 2) return 0;
    int mid = (lo + hi) / 2;
    long long c = sortCount(lo, mid) + sortCount(mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];     // ties: left first, not an inversion
        else { c += mid - i; tmp[k++] = a[j++]; } // a[j] beats everything still in the left half
    }
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
    for (int t = lo; t < hi; t++) a[t] = tmp[t];
    return c;
}

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    a.resize(n); tmp.resize(n);
    for (auto &x : a) cin >> x;
    cout << sortCount(0, n) << "\n";
}
