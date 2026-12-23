#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

long long P, Q;

// returns the LCA's node if both p and q are below x, else whichever of them is below x, else 0
int lca(int x) {
    if (x == 0) return 0;
    if (val[x] == P || val[x] == Q) return x;
    int a = lca(L[x]), b = lca(R[x]);
    if (a && b) return x;
    return a ? a : b;
}

vector<int> dep;
void depths(int x, int d) {
    if (x == 0) return;
    dep[x] = d;
    depths(L[x], d + 1);
    depths(R[x], d + 1);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    cin >> P >> Q;
    dep.assign(n + 1, 0);
    depths(1, 0);
    int a = 0, b = 0;
    for (int i = 1; i <= n; i++) {
        if (val[i] == P) a = i;
        if (val[i] == Q) b = i;
    }
    cout << dep[a] + dep[b] - 2 * dep[lca(1)] << '\n';
    return 0;
}
