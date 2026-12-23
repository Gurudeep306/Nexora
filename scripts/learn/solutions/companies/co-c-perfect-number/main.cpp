#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n; cin >> n;
    if (n < 2) { cout << "NO\n"; return 0; }
    long long sum = 1;                                   // 1 divides every n > 1
    for (long long d = 2; d * d <= n; d++)
        if (n % d == 0) { sum += d; if (d != n / d) sum += n / d; }   // the pair d, n/d
    cout << (sum == n ? "YES" : "NO") << "\n";
}
