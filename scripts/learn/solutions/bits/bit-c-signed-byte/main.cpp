#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    cin >> t;
    while (t--) {
        string s;
        cin >> s;
        int v = 0;
        for (char c : s) v = v * 2 + (c - '0');
        if (v >= 128) v -= 256;       // the top bit is worth -128, not +128
        cout << v << "\n";
    }
}
