#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n;
    cin >> n;
    long long c = 0;
    for (long long d = 1; d * d <= n; d++) {
        if (n % d == 0) c += (d * d == n) ? 1 : 2;   // d and n/d, once if equal
    }
    cout << c << "\n";
    return 0;
}
