#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> a(n);
    int total = 0;
    for (auto &x : a) { cin >> x; total += x; }
    if (total % 2) { cout << "NO\n"; return 0; }             // odd totals never split
    bitset<20001> can;
    can[0] = 1;
    for (int x : a) can |= can << x;                          // every reachable sum, plus x
    cout << (can[total / 2] ? "YES" : "NO") << "\n";
}
