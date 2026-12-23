#include <bits/stdc++.h>
using namespace std;

vector<long long> a, tmp;

long long sortCount(int lo, int hi) {
    if (lo >= hi) return 0;
    int mid = (lo + hi) / 2;
    long long inv = sortCount(lo, mid) + sortCount(mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else { inv += mid - i + 1; tmp[k++] = a[j++]; }
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
    return inv;
}

int main() {
    int n;
    scanf("%d", &n);
    a.resize(n);
    tmp.resize(n);
    for (auto& x : a) scanf("%lld", &x);
    printf("%lld\n", sortCount(0, n - 1));
}
