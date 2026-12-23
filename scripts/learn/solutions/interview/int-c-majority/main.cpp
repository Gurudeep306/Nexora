#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<int> a(n);
    for (auto &x : a) cin >> x;
    int cand = 0, count = 0;
    for (int x : a) {
        if (count == 0) cand = x;          // nothing left: x takes over
        count += (x == cand) ? 1 : -1;     // a vote against cancels one for
    }
    long long votes = 0;
    for (int x : a) votes += (x == cand);  // the only possible winner: check it
    cout << (2 * votes > n ? cand : -1) << "\n";
}
