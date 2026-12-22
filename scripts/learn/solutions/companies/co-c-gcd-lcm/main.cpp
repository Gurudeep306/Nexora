#include <bits/stdc++.h>
using namespace std;

int main() {
    long long a, b; cin >> a >> b;
    long long x = a, y = b;
    while (y) { long long t = x % y; x = y; y = t; }   // gcd(x, y) = gcd(y, x mod y)
    cout << x << " " << a / x * b << "\n";             // divide first: no overflow
}
