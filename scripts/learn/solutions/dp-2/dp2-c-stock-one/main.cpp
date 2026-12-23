#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    long long low = LLONG_MAX / 2, best = 0;
    for (int i = 0; i < n; i++) {
        long long p;
        scanf("%lld", &p);
        best = max(best, p - low);      // sell today after the cheapest earlier day
        low = min(low, p);
    }
    printf("%lld\n", best);
}
