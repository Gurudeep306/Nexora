#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long k;
    scanf("%d %lld", &n, &k);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    sort(a.begin(), a.end());
    long long lo = a[n / 2], hi = a[n / 2] + k;
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2, need = 0;
        for (int i = n / 2; i < n && a[i] < mid && need <= k; i++) need += mid - a[i];
        if (need <= k) lo = mid; else hi = mid - 1;
    }
    printf("%lld\n", lo);
}
