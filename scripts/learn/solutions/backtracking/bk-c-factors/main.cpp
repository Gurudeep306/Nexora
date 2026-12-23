#include <bits/stdc++.h>
using namespace std;

long long go(long long m, long long start) {
    long long total = 0;
    for (long long f = start; f * f <= m; f++) {
        if (m % f) continue;
        total += 1 + go(m / f, f);        // f · (m/f), or f · (split m/f further)
    }
    return total;
}

int main() {
    long long n; cin >> n;
    cout << go(n, 2) << "\n";
}
