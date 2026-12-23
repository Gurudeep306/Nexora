#include <bits/stdc++.h>
using namespace std;

vector<long long> a, tmp;
long long cnt = 0;

void sortRange(int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    sortRange(lo, mid);
    sortRange(mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
        cnt++;
        tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
}

int main() {
    int n;
    scanf("%d", &n);
    a.resize(n);
    tmp.resize(n);
    for (auto& x : a) scanf("%lld", &x);
    sortRange(0, n - 1);
    printf("%lld\n", cnt);
}
