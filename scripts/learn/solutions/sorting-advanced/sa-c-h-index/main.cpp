#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> cnt(n + 1, 0);
    for (int i = 0; i < n; i++) { long long c; scanf("%lld", &c); cnt[min<long long>(c, n)]++; }
    int atLeast = 0;
    for (int h = n; h >= 0; h--) {
        atLeast += cnt[h];
        if (atLeast >= h) { printf("%d\n", h); return 0; }
    }
}
