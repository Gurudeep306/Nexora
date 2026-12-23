#include <bits/stdc++.h>
using namespace std;

int n;
long long total, best;
vector<long long> a;

void go(int i, long long s) {                  // s = team A's total so far
    if (i == n - 1) { best = min(best, llabs(total - 2 * s)); return; }
    go(i + 1, s + a[i]);                        // a[i] joins team A
    go(i + 1, s);                               // a[i] joins team B
}

int main() {
    cin >> n; a.resize(n);
    for (auto& x : a) { cin >> x; total += x; }
    best = total;
    go(0, 0);                                   // a[n-1] always in team B
    cout << best << "\n";
}
