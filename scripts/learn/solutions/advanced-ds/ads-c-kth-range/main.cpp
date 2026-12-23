#include <bits/stdc++.h>
using namespace std;

const int MAXNODES = 20005 * 18;
int lc[MAXNODES], rc[MAXNODES], cnt[MAXNODES], nodes = 1;   // node 0 is the empty tree

int insert(int prev, int lo, int hi, int x) {               // a copy of prev with x added
    int cur = nodes++;
    lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + 1;
    if (lo < hi) {
        int mid = (lo + hi) / 2;
        if (x <= mid) lc[cur] = insert(lc[prev], lo, mid, x);
        else rc[cur] = insert(rc[prev], mid + 1, hi, x);
    }
    return cur;
}

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    vector<int> vals(a);
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    int m = vals.size();
    vector<int> root(n + 1, 0);
    for (int i = 0; i < n; i++)
        root[i + 1] = insert(root[i], 0, m - 1, lower_bound(vals.begin(), vals.end(), a[i]) - vals.begin());
    while (q--) {
        int l, r, k;
        scanf("%d %d %d", &l, &r, &k);
        int A = root[l - 1], B = root[r], lo = 0, hi = m - 1;
        while (lo < hi) {                                    // walk both versions together
            int mid = (lo + hi) / 2, left = cnt[lc[B]] - cnt[lc[A]];
            if (k <= left) { A = lc[A]; B = lc[B]; hi = mid; }
            else { k -= left; A = rc[A]; B = rc[B]; lo = mid + 1; }
        }
        printf("%d\n", vals[lo]);
    }
}
