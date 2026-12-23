#include <bits/stdc++.h>
using namespace std;

long long ds(long long n) {
    if (n == 0) return 0;               // base case
    return n % 10 + ds(n / 10);         // last digit + the rest
}

int main() {
    int t;
    cin >> t;
    while (t--) {
        long long n;
        cin >> n;
        cout << ds(n) << "\n";
    }
}
