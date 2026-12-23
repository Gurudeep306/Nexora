#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = s.size(), bestL = 0, bestLen = 1;
    for (int c = 0; c < n; c++) {
        for (int e = 0; e < 2; e++) {
            int lo = c, hi = c + e;
            while (lo >= 0 && hi < n && s[lo] == s[hi]) lo--, hi++;
            int len = hi - lo - 1;
            if (len > bestLen || (len == bestLen && lo + 1 < bestL)) bestL = lo + 1, bestLen = len;
        }
    }
    cout << s.substr(bestL, bestLen) << '\n';
}
