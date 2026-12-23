#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

vector<long long> out;

bool leaf(int x) { return L[x] == 0 && R[x] == 0; }

void leaves(int x) {
    if (x == 0) return;
    if (leaf(x)) { out.push_back(val[x]); return; }
    leaves(L[x]);
    leaves(R[x]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    out.push_back(val[1]);
    if (!leaf(1)) {
        for (int x = L[1]; x && !leaf(x); x = L[x] ? L[x] : R[x]) out.push_back(val[x]);
        leaves(1);
        vector<long long> right;
        for (int x = R[1]; x && !leaf(x); x = R[x] ? R[x] : L[x]) right.push_back(val[x]);
        out.insert(out.end(), right.rbegin(), right.rend());
    }
    for (size_t i = 0; i < out.size(); i++) cout << out[i] << (i + 1 < out.size() ? ' ' : '\n');
    return 0;
}
