#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n;
    cin >> n;
    string out;
    while (n > 0) {
        n -= 1;
        out += char('A' + n % 26);
        n /= 26;
    }
    reverse(out.begin(), out.end());
    cout << out << '\n';
}
