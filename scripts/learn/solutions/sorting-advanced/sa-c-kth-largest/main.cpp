#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    nth_element(a.begin(), a.begin() + (n - k), a.end());   // library quickselect
    printf("%lld\n", a[n - k]);
}
