#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<int> days(n);
    for (auto& d : days) scanf("%d", &d);
    long long p1, p7, p30; scanf("%lld %lld %lld", &p1, &p7, &p30);
    int last = days.back();
    vector<char> travel(last + 1, 0);
    for (int d : days) travel[d] = 1;
    vector<long long> best(last + 1, 0);
    for (int d = 1; d <= last; d++) {
        if (!travel[d]) { best[d] = best[d - 1]; continue; }
        best[d] = min({best[d - 1] + p1,                 // a pass that ends today
                       best[max(0, d - 7)] + p7,
                       best[max(0, d - 30)] + p30});
    }
    printf("%lld\n", best[last]);
}
