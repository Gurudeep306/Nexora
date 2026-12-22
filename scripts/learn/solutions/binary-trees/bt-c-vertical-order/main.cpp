#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    vector<array<long long, 3>> items;  // column, row, value
    vector<array<int, 3>> q = {{1, 0, 0}};  // node, column, row
    for (size_t h = 0; h < q.size(); h++) {
        auto [x, c, r] = q[h];
        items.push_back({c, r, val[x]});
        if (L[x]) q.push_back({L[x], c - 1, r + 1});
        if (R[x]) q.push_back({R[x], c + 1, r + 1});
    }
    sort(items.begin(), items.end());
    for (size_t i = 0; i < items.size(); i++) {
        bool newLine = i + 1 == items.size() || items[i + 1][0] != items[i][0];
        cout << items[i][2] << (newLine ? '\n' : ' ');
    }
    return 0;
}
