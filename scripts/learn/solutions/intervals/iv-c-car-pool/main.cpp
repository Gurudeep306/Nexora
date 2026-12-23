#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long cap;
    scanf("%d %lld", &n, &cap);
    vector<long long> d(1000002, 0);
    for (int i = 0; i < n; i++) {
        int p, a, b;
        scanf("%d %d %d", &p, &a, &b);
        d[a] += p;
        d[b] -= p;
    }
    long long load = 0;
    for (int x = 0; x <= 1000000; x++) {
        load += d[x];
        if (load > cap) { puts("NO"); return 0; }
    }
    puts("YES");
}
