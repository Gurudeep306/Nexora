#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    int B = 1;
    while (B * B < n) B++;
    vector<vector<int>> blocks((n + B - 1) / B);     // each block kept sorted
    for (int i = 0; i < n; i++) blocks[i / B].push_back(a[i]);
    for (auto& b : blocks) sort(b.begin(), b.end());
    while (q--) {
        int t;
        scanf("%d", &t);
        if (t == 1) {
            int i, x;
            scanf("%d %d", &i, &x);
            i--;
            auto& b = blocks[i / B];
            b.erase(lower_bound(b.begin(), b.end(), a[i]));
            b.insert(lower_bound(b.begin(), b.end(), x), x);
            a[i] = x;
        } else {
            int l, r, x, c = 0;
            scanf("%d %d %d", &l, &r, &x);
            l--; r--;
            while (l <= r && l % B != 0) c += a[l++] >= x;
            while (l + B - 1 <= r) {                  // values >= x in a whole block
                auto& b = blocks[l / B];
                c += b.end() - lower_bound(b.begin(), b.end(), x);
                l += B;
            }
            while (l <= r) c += a[l++] >= x;
            printf("%d\n", c);
        }
    }
}
