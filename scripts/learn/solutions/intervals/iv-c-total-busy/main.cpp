#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<long long, long long>> v(n);
    for (auto& [s, e] : v) scanf("%lld %lld", &s, &e);
    sort(v.begin(), v.end());
    long long total = 0, cs = v[0].first, ce = v[0].second;
    for (int i = 1; i < n; i++) {
        if (v[i].first <= ce) ce = max(ce, v[i].second);
        else { total += ce - cs; cs = v[i].first; ce = v[i].second; }
    }
    total += ce - cs;
    printf("%lld\n", total);
}
