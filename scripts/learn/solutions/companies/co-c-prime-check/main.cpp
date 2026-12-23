#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n; cin >> n;
    bool prime = n >= 2 && (n == 2 || n % 2 != 0);
    for (long long d = 3; prime && d * d <= n; d += 2)   // a factor <= sqrt(n) exists if n is composite
        if (n % d == 0) prime = false;
    cout << (prime ? "YES" : "NO") << "\n";
}
