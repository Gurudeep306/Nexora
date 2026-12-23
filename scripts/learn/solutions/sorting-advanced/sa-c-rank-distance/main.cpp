#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> p(n), pos(n + 1), tree(n + 1, 0);
    for (auto& x : p) scanf("%d", &x);
    for (int i = 0; i < n; i++) { int x; scanf("%d", &x); pos[x] = i; }
    long long inv = 0;
    for (int i = 0; i < n; i++) {
        int b = pos[p[i]] + 1, s = 0;
        for (int k = b; k > 0; k -= k & -k) s += tree[k];
        inv += i - s;                    // seen values larger than b
        for (int k = b; k <= n; k += k & -k) tree[k]++;
    }
    printf("%lld\n", inv);
}
