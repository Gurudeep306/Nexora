#include <bits/stdc++.h>
using namespace std;

int main() {
    unsigned long long n; cin >> n;
    if (n == 0) { cout << "0\n"; return 0; }
    string bits;
    while (n > 0) { bits += char('0' + n % 2); n /= 2; }   // lowest bit first
    reverse(bits.begin(), bits.end());
    cout << bits << "\n";
}
