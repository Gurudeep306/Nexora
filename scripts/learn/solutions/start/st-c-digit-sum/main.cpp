#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n;
    cin >> n;
    long long s = 0;
    while (n > 0) {
        s += n % 10;     // last digit
        n /= 10;         // drop it
    }
    cout << s << "\n";
    return 0;
}
