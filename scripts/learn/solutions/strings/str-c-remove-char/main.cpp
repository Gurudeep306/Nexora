#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    char c;
    cin >> s >> c;
    size_t w = 0;
    for (char x : s)
        if (x != c) s[w++] = x;
    s.resize(w);
    cout << s << '\n';
}
