#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, p;
    scanf("%d %d", &n, &p);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    long long x = a[p];
    int ans = 0;
    for (int i = 0; i < n; i++)
        if (a[i] < x || (a[i] == x && i < p)) ans++;
    printf("%d\n", ans);
}
