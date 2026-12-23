#include <bits/stdc++.h>
using namespace std;

void bin(long long n, string &out) {
    if (n >= 2) bin(n / 2, out);   // the higher digits first
    out += char('0' + n % 2);      // then the last bit, as the call returns
}

int main() {
    int t;
    cin >> t;
    string all;
    while (t--) {
        long long n;
        cin >> n;
        string s;
        bin(n, s);
        all += s + "\n";
    }
    cout << all;
}
