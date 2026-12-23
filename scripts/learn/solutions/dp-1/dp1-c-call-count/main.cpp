#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    long long n; cin >> n;
    long long a = 1, b = 1;            // C(i), C(i + 1)
    for (long long i = 0; i < n; i++) {
        long long c = (1 + a + b) % MOD;   // the call itself + both subtrees
        a = b; b = c;
    }
    cout << a << "\n";
}
