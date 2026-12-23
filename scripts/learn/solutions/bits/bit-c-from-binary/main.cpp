#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    cin >> t;
    while (t--) {
        string s;
        cin >> s;
        long long v = 0;
        for (char c : s) v = v << 1 | (c - '0');   // double, then add the new digit
        cout << v << "\n";
    }
}
