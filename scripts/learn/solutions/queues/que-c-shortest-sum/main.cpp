#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long k;
    scanf("%d %lld", &n, &k);
    vector<long long> P(n + 1, 0);
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); P[i + 1] = P[i] + x; }
    vector<int> d(n + 1);
    int h = 0, t = 0;                                  // starts with increasing prefix sums
    int best = n + 1;
    for (int j = 0; j <= n; j++) {
        while (h < t && P[j] - P[d[h]] >= k) best = min(best, j - d[h++]);   // found its partner
        while (h < t && P[d[t - 1]] >= P[j]) t--;     // beaten by j: later and no larger
        d[t++] = j;
    }
    printf("%d\n", best <= n ? best : -1);
}
