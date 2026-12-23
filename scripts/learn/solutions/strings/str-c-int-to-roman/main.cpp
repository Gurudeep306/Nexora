#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    const int v[] = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    const char *r[] = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
    string out;
    for (int k = 0; k < 13; k++)
        while (n >= v[k]) { out += r[k]; n -= v[k]; }
    cout << out << '\n';
}
