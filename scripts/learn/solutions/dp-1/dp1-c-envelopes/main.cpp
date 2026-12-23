#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<pair<int, int>> e(n);
    for (auto& [w, h] : e) scanf("%d %d", &w, &h);
    sort(e.begin(), e.end(), [](auto& x, auto& y) {
        return x.first != y.first ? x.first < y.first : x.second > y.second;   // equal widths: tall first
    });
    vector<int> tails;
    for (auto& [w, h] : e) {
        auto it = lower_bound(tails.begin(), tails.end(), h);   // strict LIS on heights
        if (it == tails.end()) tails.push_back(h); else *it = h;
    }
    printf("%zu\n", tails.size());
}
