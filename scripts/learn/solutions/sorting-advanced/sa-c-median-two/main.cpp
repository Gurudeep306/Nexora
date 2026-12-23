#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    scanf("%d", &m);
    vector<long long> b(m);
    for (auto& x : b) scanf("%lld", &x);
    int target = (n + m - 1) / 2, i = 0, j = 0;
    long long x = 0;
    for (int k = 0; k <= target; k++) {
        if (j >= m || (i < n && a[i] <= b[j])) x = a[i++];
        else x = b[j++];
    }
    printf("%lld\n", x);
}
