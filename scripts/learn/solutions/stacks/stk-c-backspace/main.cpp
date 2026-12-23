#include <bits/stdc++.h>
using namespace std;

string typed(const string& s) {
    string st;                              // a string used as a stack of characters
    for (char c : s) {
        if (c == '#') { if (!st.empty()) st.pop_back(); }
        else if (c >= 'a' && c <= 'z') st.push_back(c);
    }
    return st;
}

int main() {
    string a, b;
    getline(cin, a);
    getline(cin, b);
    puts(typed(a) == typed(b) ? "YES" : "NO");
}
