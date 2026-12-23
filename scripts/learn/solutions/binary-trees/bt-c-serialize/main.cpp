#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

string out;

void ser(int x) {
    if (!out.empty()) out += ' ';
    if (x == 0) { out += '#'; return; }
    out += to_string(val[x]);
    ser(L[x]);
    ser(R[x]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    ser(1);
    cout << out << '\n';
    return 0;
}
