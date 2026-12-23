#include <bits/stdc++.h>
using namespace std;

int main() {
    long long s[3];
    cin >> s[0] >> s[1] >> s[2];
    sort(s, s + 3);
    long long a = s[0], b = s[1], c = s[2];
    if (a + b <= c) cout << "Invalid\n";          // 64-bit: a + b can reach 2e9
    else if (a == c) cout << "Equilateral\n";
    else if (a == b || b == c) cout << "Isosceles\n";
    else cout << "Scalene\n";
    return 0;
}
