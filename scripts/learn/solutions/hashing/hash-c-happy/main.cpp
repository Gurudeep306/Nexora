#include <bits/stdc++.h>
using namespace std;

int next_value(long long x) {
    int s = 0;
    for (; x; x /= 10) s += (x % 10) * (x % 10);
    return s;
}

int main() {
    int q;
    cin >> q;
    while (q--) {
        long long x;
        cin >> x;
        unordered_set<long long> seen;
        while (x != 1 && !seen.count(x)) { seen.insert(x); x = next_value(x); }
        cout << (x == 1 ? "HAPPY" : "SAD") << '\n';
    }
}
