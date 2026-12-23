#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n;
    cin >> n;
    if (n < 0) n = -n;
    int d = 0;
    do {                 // do-while: 0 still counts as one digit
        d++;
        n /= 10;
    } while (n > 0);
    cout << d << "\n";
    return 0;
}
