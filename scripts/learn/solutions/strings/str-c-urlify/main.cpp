#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, out;
    getline(cin, s);
    if (!s.empty() && s.back() == '\r') s.pop_back();
    out.reserve(s.size() * 3);
    for (char c : s) {
        if (c == ' ') out += "%20";
        else out += c;
    }
    cout << out << '\n';
}
