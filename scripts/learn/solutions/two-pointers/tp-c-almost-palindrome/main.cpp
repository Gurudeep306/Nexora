#include <bits/stdc++.h>
using namespace std;

static bool isPal(const string& s, int i, int j) {
    while (i < j) if (s[i++] != s[j--]) return false;
    return true;
}

int main() {
    string s;
    cin >> s;
    int lo = 0, hi = (int)s.size() - 1;
    bool ok = true;
    while (lo < hi) {
        if (s[lo] != s[hi]) {                       // delete s[lo] or s[hi]
            ok = isPal(s, lo + 1, hi) || isPal(s, lo, hi - 1);
            break;
        }
        lo++; hi--;
    }
    cout << (ok ? "YES" : "NO") << '\n';
}
