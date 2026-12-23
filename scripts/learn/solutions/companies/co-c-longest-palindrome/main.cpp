#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;
    int n = s.size(), bs = 0, bl = 1;
    for (int c = 0; c < 2 * n - 1; c++) {
        int lo = c / 2, hi = lo + c % 2;                       // odd centre or even gap
        while (lo >= 0 && hi < n && s[lo] == s[hi]) { lo--; hi++; }
        int len = hi - lo - 1, st = lo + 1;
        if (len > bl || (len == bl && st < bs)) { bs = st; bl = len; }   // longest, then earliest
    }
    cout << s.substr(bs, bl) << "\n";
}
