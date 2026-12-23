#include <bits/stdc++.h>
using namespace std;

string s, out;

void go(size_t i) {
    if (i >= s.size()) return;
    if (s[i] == 'p' && i + 1 < s.size() && s[i + 1] == 'i') { out += "3.14"; go(i + 2); }
    else { out += s[i]; go(i + 1); }
}

int main() {
    cin >> s;
    go(0);
    cout << out << "\n";
}
