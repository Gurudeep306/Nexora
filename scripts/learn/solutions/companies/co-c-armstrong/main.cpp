#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n; cin >> n;
    int k = 0;
    for (long long m = n; m > 0; m /= 10) k++;                 // digit count
    long long sum = 0;
    for (long long m = n; m > 0; m /= 10) {
        long long d = m % 10, p = 1;
        for (int i = 0; i < k; i++) p *= d;                     // d^k with integers
        sum += p;
    }
    cout << (sum == n ? "YES" : "NO") << "\n";
}
