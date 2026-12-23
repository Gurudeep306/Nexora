#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, out;
    cin >> s;
    size_t i = 0, n = s.size();
    while (i < n) {
        size_t j = i;
        while (j < n && s[j] == s[i]) j++;
        out += s[i];
        out += to_string(j - i);
        i = j;
    }
    cout << out << '\n';
}
