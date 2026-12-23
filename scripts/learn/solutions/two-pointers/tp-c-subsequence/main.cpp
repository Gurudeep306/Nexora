#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, t;
    cin >> s >> t;
    size_t i = 0;
    for (char c : t)
        if (i < s.size() && s[i] == c) i++;         // the earliest match is never worse
    cout << (i == s.size() ? "YES" : "NO") << '\n';
}
