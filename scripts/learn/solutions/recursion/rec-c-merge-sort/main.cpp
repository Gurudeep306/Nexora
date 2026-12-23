#include <bits/stdc++.h>
using namespace std;

vector<long long> a, buf;

void msort(int lo, int hi) {                 // sorts a[lo, hi)
    if (hi - lo <= 1) return;
    int mid = (lo + hi) / 2;
    msort(lo, mid);
    msort(mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) buf[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
    while (i < mid) buf[k++] = a[i++];
    while (j < hi) buf[k++] = a[j++];
    for (int t = lo; t < hi; t++) a[t] = buf[t];
}

int main() {
    int n;
    scanf("%d", &n);
    a.resize(n); buf.resize(n);
    for (auto &x : a) scanf("%lld", &x);
    msort(0, n);
    string out;
    for (int i = 0; i < n; i++) { out += to_string(a[i]); out += (i + 1 < n ? ' ' : '\n'); }
    fputs(out.c_str(), stdout);
}
