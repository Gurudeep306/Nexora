#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    long long d = 0;
    for (char c : s) d += c - '0';         // the one big digit sum
    while (d >= 10) {                       // root(n) = root(digitSum(n)), as a loop
        long long t = 0;
        for (; d; d /= 10) t += d % 10;
        d = t;
    }
    cout << d << "\n";
}
