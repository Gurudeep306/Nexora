#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    if (!s.empty() && s.back() == '\r') s.pop_back();
    int lo = 0, hi = (int)s.size() - 1;
    bool ok = true;
    while (lo < hi) {
        unsigned char a = s[lo], b = s[hi];
        if (!isalnum(a)) lo++;                       // does not count: skip it
        else if (!isalnum(b)) hi--;
        else if (tolower(a) != tolower(b)) { ok = false; break; }
        else { lo++; hi--; }
    }
    cout << (ok ? "YES" : "NO") << '\n';
}
