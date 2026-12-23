#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n;
    cin >> n;
    long long r = 0;                 // 64-bit: 1000000009 reversed is 9000000001
    while (n > 0) {
        r = r * 10 + n % 10;
        n /= 10;
    }
    cout << r << "\n";
    return 0;
}
