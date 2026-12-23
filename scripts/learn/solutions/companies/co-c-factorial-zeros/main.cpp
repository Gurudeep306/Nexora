#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n; cin >> n;
    long long z = 0;
    while (n > 0) { n /= 5; z += n; }   // multiples of 5, of 25, of 125, ...
    cout << z << "\n";
}
