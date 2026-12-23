#include <bits/stdc++.h>
using namespace std;

string s;

bool pal(int i, int j) {
    if (i >= j) return true;            // 0 or 1 letters
    if (s[i] != s[j]) return false;     // the ends differ
    return pal(i + 1, j - 1);           // the middle decides
}

int main() {
    cin >> s;
    cout << (pal(0, (int)s.size() - 1) ? "YES" : "NO") << "\n";
}
