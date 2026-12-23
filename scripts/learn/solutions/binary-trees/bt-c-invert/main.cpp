#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

void invert(int x) {
    if (x == 0) return;
    swap(L[x], R[x]);
    invert(L[x]);
    invert(R[x]);
}

vector<long long> out;
void pre(int x) {
    if (x == 0) return;
    out.push_back(val[x]);
    pre(L[x]);
    pre(R[x]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    invert(1);
    pre(1);
    for (size_t i = 0; i < out.size(); i++) cout << out[i] << (i + 1 < out.size() ? ' ' : '\n');
    return 0;
}
