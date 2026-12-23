#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<vector<long long>> mat(n, vector<long long>(n));
    for (auto& r : mat) for (auto& x : r) cin >> x;
    using E = tuple<long long, int, int>;            // value, row, column
    priority_queue<E, vector<E>, greater<E>> h;
    for (int i = 0; i < n; i++) h.push({mat[i][0], i, 0});   // one front per row
    for (int t = 1; t < k; t++) {
        auto [v, i, j] = h.top();
        h.pop();
        if (j + 1 < n) h.push({mat[i][j + 1], i, j + 1});
    }
    cout << get<0>(h.top()) << "\n";
}
