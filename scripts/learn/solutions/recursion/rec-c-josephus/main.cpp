#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n, k;
    cin >> n >> k;
    long long j = 0;                         // J(1) = 0
    for (long long m = 2; m <= n; m++) j = (j + k) % m;   // J(m) from J(m - 1), bottom-up
    cout << j + 1 << "\n";
}
