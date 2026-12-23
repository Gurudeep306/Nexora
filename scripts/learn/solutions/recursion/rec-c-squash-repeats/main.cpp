#include <bits/stdc++.h>
using namespace std;

string s, out;

void go(size_t i) {
    if (i == s.size()) return;
    if (i == 0 || s[i] != s[i - 1]) out += s[i];   // first letter of its run
    go(i + 1);
}

int main() {
    cin >> s;
    go(0);
    cout << out << "\n";
}
