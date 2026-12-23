#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n; cin >> n;
    long long rev = 0;
    for (long long m = n; m > 0; m /= 10) rev = rev * 10 + m % 10;   // work on a copy
    cout << (rev == n ? "YES" : "NO") << "\n";
}
