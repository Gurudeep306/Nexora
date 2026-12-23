#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, out;
    cin >> s;
    for (size_t i = 0; i < s.size();) {
        size_t j = i;
        while (j < s.size() && s[j] == s[i]) j++;   // s[i..j-1] is one run
        out += s[i];
        if (j - i > 1) out += to_string(j - i);
        i = j;
    }
    cout << out << '\n';
}
