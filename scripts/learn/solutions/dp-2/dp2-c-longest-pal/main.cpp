#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = s.size(), bestL = 0, bestLen = 1;
    for (int c = 0; c < 2 * n - 1; c++) {
        int l = c / 2, r = l + c % 2;
        while (l >= 0 && r < n && s[l] == s[r]) { l--; r++; }
        int len = r - l - 1;                             // s[l + 1 .. r − 1]
        if (len > bestLen) { bestLen = len; bestL = l + 1; }   // strict: keep the leftmost
    }
    cout << s.substr(bestL, bestLen) << "\n";
}
