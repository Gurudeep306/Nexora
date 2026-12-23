#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<long long> t(n);
    for (auto &x : t) scanf("%lld", &x);
    long long total = 0;
    for (int i = 0; i < n; i++)
        total += i <= k ? min(t[i], t[k]) : min(t[i], t[k] - 1);   // behind k: one round fewer
    printf("%lld\n", total);
}
