#include <bits/stdc++.h>
using namespace std;

// move p left to the next character that survives the backspaces (or -1)
static int nextLive(const string& s, int p) {
    int skip = 0;
    while (p >= 0) {
        if (s[p] == '#') skip++;
        else if (skip > 0) skip--;
        else break;
        p--;
    }
    return p;
}

int main() {
    string a, b;
    cin >> a >> b;
    int i = a.size() - 1, j = b.size() - 1;
    bool ok = true;
    while (true) {
        i = nextLive(a, i);
        j = nextLive(b, j);
        if (i < 0 || j < 0) { ok = i < 0 && j < 0; break; }
        if (a[i] != b[j]) { ok = false; break; }
        i--; j--;
    }
    cout << (ok ? "YES" : "NO") << '\n';
}
