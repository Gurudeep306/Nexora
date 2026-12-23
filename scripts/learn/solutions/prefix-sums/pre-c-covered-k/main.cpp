#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<int> D(1000002, 0);
    for (int i = 0; i < n; i++) {
        int l, r;
        cin >> l >> r;
        D[l]++;
        D[r + 1]--;                                  // r itself is covered, r + 1 is not
    }
    int run = 0, cnt = 0;
    for (int x = 0; x <= 1000000; x++) { run += D[x]; if (run >= k) cnt++; }
    cout << cnt << '\n';
}
