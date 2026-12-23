#include <bits/stdc++.h>
using namespace std;

vector<long long> a, buf;

long long count(int lo, int hi) {            // sorts a[lo, hi), returns inversions
    if (hi - lo <= 1) return 0;
    int mid = (lo + hi) / 2;
    long long c = count(lo, mid) + count(mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) {
        if (a[i] <= a[j]) buf[k++] = a[i++];
        else { c += mid - i; buf[k++] = a[j++]; }   // a[j] jumps over mid - i elements
    }
    while (i < mid) buf[k++] = a[i++];
    while (j < hi) buf[k++] = a[j++];
    for (int t = lo; t < hi; t++) a[t] = buf[t];
    return c;
}

int main() {
    int n;
    scanf("%d", &n);
    a.resize(n); buf.resize(n);
    for (auto &x : a) scanf("%lld", &x);
    printf("%lld\n", count(0, n));
}
