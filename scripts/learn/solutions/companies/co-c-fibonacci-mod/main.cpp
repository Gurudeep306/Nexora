#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long M = 1000000007;
    int n; cin >> n;
    long long a = 0, b = 1;                 // F(k), F(k + 1)
    for (int i = 0; i < n; i++) { long long c = (a + b) % M; a = b; b = c; }
    cout << a << "\n";
}
