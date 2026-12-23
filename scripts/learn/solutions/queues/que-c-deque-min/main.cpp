#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    deque<long long> d;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        if (!d.empty() && x < d.front()) d.push_front(x);   // a smaller start: front
        else d.push_back(x);
    }
    for (int i = 0; i < n; i++) printf(i + 1 == n ? "%lld\n" : "%lld ", d[i]);
}
