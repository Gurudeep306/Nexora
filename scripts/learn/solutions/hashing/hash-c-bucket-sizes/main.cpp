#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<int> cnt(m, 0);
    for (int i = 0; i < n; i++) {
        long long k;
        cin >> k;
        cnt[((k % m) + m) % m]++;          // true remainder, even for negative k
    }
    for (int b = 0; b < m; b++) cout << cnt[b] << (b + 1 < m ? ' ' : '\n');
}
