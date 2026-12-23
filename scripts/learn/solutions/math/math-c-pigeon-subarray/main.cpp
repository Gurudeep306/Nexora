#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto &x : a) scanf("%lld", &x);
    vector<int> seen(n, -1);
    seen[0] = 0;
    long long s = 0;
    for (int i = 1; i <= n; i++) {
        s = (s + a[i - 1]) % n;
        if (seen[s] != -1) { printf("%d %d\n", seen[s] + 1, i); return 0; }
        seen[s] = i;
    }
    return 0;
}
