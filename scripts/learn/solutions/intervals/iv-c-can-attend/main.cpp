#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> v(n);
    for (auto& [s, e] : v) scanf("%d %d", &s, &e);
    sort(v.begin(), v.end());
    bool ok = true;
    for (int i = 1; i < n; i++)
        if (v[i].first < v[i - 1].second) ok = false;
    puts(ok ? "YES" : "NO");
}
