#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int n; cin >> n;
    long long end0 = 1, end1 = 1;          // length 1: "0" and "1"
    for (int i = 2; i <= n; i++) {
        long long n0 = (end0 + end1) % MOD; // a 0 may follow anything
        long long n1 = end0;                // a 1 only after a 0
        end0 = n0; end1 = n1;
    }
    cout << (end0 + end1) % MOD << "\n";
}
