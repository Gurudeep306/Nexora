#include <bits/stdc++.h>
using namespace std;

int main() {
    int k;
    string a, b;
    cin >> k >> a >> b;
    int n = a.size(), m = b.size();
    if (abs(n - m) > k) { cout << -1 << "\n"; return 0; }
    const int BIG = k + 1;
    vector<int> prev(m + 1, BIG), cur(m + 1, BIG);
    for (int j = 0; j <= min(m, k); j++) prev[j] = j;
    for (int i = 1; i <= n; i++) {
        int lo = max(0, i - k), hi = min(m, i + k);
        for (int j = lo; j <= hi; j++) {
            if (j == 0) { cur[0] = min(i, BIG); continue; }
            int v;
            if (a[i - 1] == b[j - 1]) v = prev[j - 1];
            else {
                int up = j <= i - 1 + k ? prev[j] : BIG;          // inside the previous band?
                int left = j - 1 >= lo ? cur[j - 1] : BIG;        // inside this band?
                v = 1 + min({up, left, prev[j - 1]});
            }
            cur[j] = min(v, BIG);
        }
        swap(prev, cur);
    }
    cout << (prev[m] <= k ? prev[m] : -1) << "\n";
}
