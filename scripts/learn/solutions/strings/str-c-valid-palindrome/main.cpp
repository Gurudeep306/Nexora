#include <bits/stdc++.h>
using namespace std;

bool keep(char c) { return isalnum((unsigned char) c); }

int main() {
    string s;
    getline(cin, s);
    int i = 0, j = (int) s.size() - 1;
    bool ok = true;
    while (i < j) {
        while (i < j && !keep(s[i])) i++;
        while (i < j && !keep(s[j])) j--;
        if (tolower((unsigned char) s[i]) != tolower((unsigned char) s[j])) { ok = false; break; }
        i++, j--;
    }
    cout << (ok ? "YES" : "NO") << '\n';
}
