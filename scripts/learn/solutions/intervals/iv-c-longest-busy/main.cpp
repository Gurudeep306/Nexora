#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> v(n);
    for (auto& [s, e] : v) scanf("%d %d", &s, &e);
    sort(v.begin(), v.end());
    int best = 0, cs = v[0].first, ce = v[0].second;
    for (int i = 1; i < n; i++) {
        if (v[i].first <= ce) ce = max(ce, v[i].second);
        else { best = max(best, ce - cs); cs = v[i].first; ce = v[i].second; }
    }
    printf("%d\n", max(best, ce - cs));
}
