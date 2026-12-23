#include <bits/stdc++.h>
using namespace std;

int n;
long long T, best;
vector<long long> a;

void go(int i, long long sum) {
    best = min(best, llabs(sum - T));
    if (sum - T >= best || i == n) return;     // sums only grow: no better below
    go(i + 1, sum + a[i]);                      // take a[i]
    go(i + 1, sum);                             // skip a[i]
}

int main() {
    cin >> n >> T; a.resize(n);
    for (auto& x : a) cin >> x;
    best = T;                                   // the empty subset
    go(0, 0);
    cout << best << "\n";
}
