#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<long long> gain(10001, 0);
    for (int i = 0; i < n; i++) { int x; scanf("%d", &x); gain[x] += x; }   // take all copies of x
    long long prev2 = 0, prev1 = 0;
    for (int x = 1; x <= 10000; x++) {          // the robber over values
        long long cur = max(prev1, prev2 + gain[x]);
        prev2 = prev1; prev1 = cur;
    }
    printf("%lld\n", prev1);
}
