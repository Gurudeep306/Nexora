#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> r(n), c(n, 1);
    for (auto& x : r) cin >> x;
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;           // left rule
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1]) c[i] = max(c[i], c[i + 1] + 1); // right rule
    cout << accumulate(c.begin(), c.end(), 0LL) << "\n";
}
