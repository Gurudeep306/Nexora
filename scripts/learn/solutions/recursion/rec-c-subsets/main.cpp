#include <bits/stdc++.h>
using namespace std;

string s, out;

void go(int start, string &cur) {
    for (int i = start; i < (int)s.size(); i++) {
        cur.push_back(s[i]);
        out += cur; out += '\n';       // print, then extend
        go(i + 1, cur);
        cur.pop_back();
    }
}

int main() {
    cin >> s;
    string cur;
    go(0, cur);
    cout << out;
}
