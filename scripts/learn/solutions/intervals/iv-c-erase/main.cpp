#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> v(n);          // stored as (end, start) to sort by end
    for (auto& [e, s] : v) scanf("%d %d", &s, &e);
    sort(v.begin(), v.end());
    int kept = 0, last = -1;
    for (auto& [e, s] : v)
        if (s >= last) { kept++; last = e; }
    printf("%d\n", n - kept);
}
