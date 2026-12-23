#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> v(n);          // (b, a)
    for (auto& [b, a] : v) scanf("%d %d", &a, &b);
    sort(v.begin(), v.end());
    int len = 0, last = -1;
    for (auto& [b, a] : v)
        if (a > last) { len++; last = b; }
    printf("%d\n", len);
}
