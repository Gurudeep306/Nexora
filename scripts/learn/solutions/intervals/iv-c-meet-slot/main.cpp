#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d", &n);
    vector<pair<long long, long long>> A(n);
    for (auto& [s, e] : A) scanf("%lld %lld", &s, &e);
    scanf("%d", &m);
    vector<pair<long long, long long>> B(m);
    for (auto& [s, e] : B) scanf("%lld %lld", &s, &e);
    long long d;
    scanf("%lld", &d);
    int i = 0, j = 0;
    while (i < n && j < m) {
        long long lo = max(A[i].first, B[j].first), hi = min(A[i].second, B[j].second);
        if (hi - lo >= d) { printf("%lld %lld\n", lo, lo + d); return 0; }
        if (A[i].second < B[j].second) i++; else j++;
    }
    puts("-1");
}
