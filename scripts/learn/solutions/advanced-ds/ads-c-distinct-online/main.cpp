#include <bits/stdc++.h>
using namespace std;

const int MAXNODES = 20005 * 36;
int lc[MAXNODES], rc[MAXNODES], cnt[MAXNODES], nodes = 1;   // node 0 is the empty tree

int add(int prev, int lo, int hi, int i, int d) {           // a copy of prev with d added at i
    int cur = nodes++;
    lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + d;
    if (lo < hi) {
        int mid = (lo + hi) / 2;
        if (i <= mid) lc[cur] = add(lc[prev], lo, mid, i, d);
        else rc[cur] = add(rc[prev], mid + 1, hi, i, d);
    }
    return cur;
}
int fromPos(int node, int lo, int hi, int l) {              // marks at positions >= l
    if (hi < l) return 0;
    if (lo >= l) return cnt[node];
    int mid = (lo + hi) / 2;
    return fromPos(lc[node], lo, mid, l) + fromPos(rc[node], mid + 1, hi, l);
}

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<int> root(n + 1, 0);
    unordered_map<int, int> lastPos;
    lastPos.reserve(2 * n);
    // version r marks, for each value in a[0..r-1], only its last position
    for (int i = 0; i < n; i++) {
        int x, r = root[i];
        scanf("%d", &x);
        auto it = lastPos.find(x);
        if (it != lastPos.end()) r = add(r, 0, n - 1, it->second, -1);
        root[i + 1] = add(r, 0, n - 1, i, 1);
        lastPos[x] = i;
    }
    int last = 0;
    while (q--) {
        int A, B;
        scanf("%d %d", &A, &B);
        int l = A ^ last, r = B ^ last;
        last = fromPos(root[r], 0, n - 1, l - 1);
        printf("%d\n", last);
    }
}
