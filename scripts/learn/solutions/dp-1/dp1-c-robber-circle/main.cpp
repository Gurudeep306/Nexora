#include <bits/stdc++.h>
using namespace std;

long long line(const vector<long long>& a, int from, int to) {   // houses from .. to - 1
    long long prev2 = 0, prev1 = 0;
    for (int i = from; i < to; i++) {
        long long cur = max(prev1, prev2 + a[i]);
        prev2 = prev1; prev1 = cur;
    }
    return prev1;
}

int main() {
    int n; scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    if (n == 1) { printf("%lld\n", a[0]); return 0; }
    printf("%lld\n", max(line(a, 1, n), line(a, 0, n - 1)));   // leave out first, or last
}
