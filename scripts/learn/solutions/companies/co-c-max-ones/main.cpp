#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    int cur = 0, best = 0;                       // cur = run of 1s ending here
    for (int i = 0; i < n; i++) {
        int x; cin >> x;
        cur = (x == 1) ? cur + 1 : 0;
        best = max(best, cur);                   // update every step, not only at a 0
    }
    cout << best << "\n";
}
