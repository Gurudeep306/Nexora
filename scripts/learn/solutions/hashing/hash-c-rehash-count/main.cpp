#include <bits/stdc++.h>
using namespace std;

int main() {
    long long c, a, b, n;
    cin >> c >> a >> b >> n;
    long long resizes = 0, moves = 0;
    while (true) {
        long long s = c * a / b + 1;      // first size that breaks size / c <= a / b
        if (s > n) break;
        resizes++;
        moves += s;                       // every stored key is moved
        c *= 2;
    }
    cout << resizes << ' ' << c << ' ' << moves << '\n';
}
