#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> v(n);          // (end, start)
    for (auto& [e, s] : v) scanf("%d %d", &s, &e);
    sort(v.begin(), v.end());
    int arrows = 0, point = -1;
    for (auto& [e, s] : v)
        if (s > point) { point = e; arrows++; }
    printf("%d\n", arrows);
}
