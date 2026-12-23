#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; long long W; scanf("%d %lld", &n, &W);
    vector<long long> w(n); vector<int> v(n);
    int total = 0;
    for (int i = 0; i < n; i++) { scanf("%lld %d", &w[i], &v[i]); total += v[i]; }
    const long long INF = LLONG_MAX / 2;
    vector<long long> least(total + 1, INF);         // least[x]: lightest set worth exactly x
    least[0] = 0;
    for (int i = 0; i < n; i++)
        for (int x = total; x >= v[i]; x--)
            least[x] = min(least[x], least[x - v[i]] + w[i]);
    int ans = 0;
    for (int x = total; x >= 0; x--) if (least[x] <= W) { ans = x; break; }
    printf("%d\n", ans);
}
