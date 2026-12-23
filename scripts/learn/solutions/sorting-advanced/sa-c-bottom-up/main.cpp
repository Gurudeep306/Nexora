#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n), out(n);
    for (auto& x : a) scanf("%lld", &x);
    for (int w = 1; w < n; w *= 2) {
        for (int lo = 0; lo < n; lo += 2 * w) {
            int mid = min(lo + w, n), hi = min(lo + 2 * w, n);
            int i = lo, j = mid, k = lo;
            while (i < mid && j < hi) out[k++] = a[i] <= a[j] ? a[i++] : a[j++];
            while (i < mid) out[k++] = a[i++];
            while (j < hi) out[k++] = a[j++];
        }
        swap(a, out);
        for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", a[i]);
        printf("\n");
    }
}
