#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> S(n), E(n);
    for (int i = 0; i < n; i++) scanf("%d %d", &S[i], &E[i]);
    sort(E.begin(), E.end());
    long long apart = 0;
    for (int s : S) apart += lower_bound(E.begin(), E.end(), s) - E.begin();
    printf("%lld\n", (long long)n * (n - 1) / 2 - apart);
}
