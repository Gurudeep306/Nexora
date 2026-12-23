#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> S(n), E(n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &S[i], &E[i]);
    sort(S.begin(), S.end());
    sort(E.begin(), E.end());
    int cnt = 0, best = 0, j = 0;
    long long at = S[0];
    for (long long x : S) {
        while (E[j] < x) { j++; cnt--; }
        if (++cnt > best) { best = cnt; at = x; }
    }
    printf("%d %lld\n", best, at);
}
