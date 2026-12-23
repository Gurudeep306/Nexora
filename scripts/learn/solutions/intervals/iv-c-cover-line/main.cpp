#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> v(n);
    for (auto& [s, e] : v) scanf("%d %d", &s, &e);
    int L;
    scanf("%d", &L);
    sort(v.begin(), v.end());
    int reach = 0, used = 0, i = 0;
    while (reach < L) {
        int best = reach;
        while (i < n && v[i].first <= reach) best = max(best, v[i++].second);
        if (best == reach) { puts("-1"); return 0; }
        reach = best;
        used++;
    }
    printf("%d\n", used);
}
