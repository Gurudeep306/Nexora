#include <bits/stdc++.h>
using namespace std;

int main() {
    unsigned long long n; cin >> n;
    int sum = 0;
    while (n > 0) { sum += n % 10; n /= 10; }   // take the last digit, drop it
    cout << sum << "\n";
}
