#include <bits/stdc++.h>
using namespace std;

bool pal(const string &s, int i, int j) {
    while (i < j) if (s[i++] != s[j--]) return false;
    return true;
}

int main() {
    string s;
    cin >> s;
    int i = 0, j = (int) s.size() - 1;
    while (i < j && s[i] == s[j]) i++, j--;
    bool ok = i >= j || pal(s, i + 1, j) || pal(s, i, j - 1);
    cout << (ok ? "YES" : "NO") << '\n';
}
