#include <bits/stdc++.h>
using namespace std;

vector<long long> a;

long long best(int lo, int hi) {
    if (lo == hi) return a[lo];
    int mid = (lo + hi) / 2;
    long long s = 0, L = LLONG_MIN, R = LLONG_MIN;
    for (int i = mid; i >= lo; i--) { s += a[i]; L = max(L, s); }       // best suffix of the left
    s = 0;
    for (int i = mid + 1; i <= hi; i++) { s += a[i]; R = max(R, s); }   // best prefix of the right
    return max({best(lo, mid), best(mid + 1, hi), L + R});
}

int main() {
    int n;
    scanf("%d", &n);
    a.resize(n);
    for (auto &x : a) scanf("%lld", &x);
    printf("%lld\n", best(0, n - 1));
}
