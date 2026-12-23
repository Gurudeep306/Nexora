#include <bits/stdc++.h>
using namespace std;

int n;
string out;

void go(string &cur, int open, int close) {
    if ((int)cur.size() == 2 * n) { out += cur; out += '\n'; return; }
    if (open < n) { cur.push_back('('); go(cur, open + 1, close); cur.pop_back(); }
    if (close < open) { cur.push_back(')'); go(cur, open, close + 1); cur.pop_back(); }
}

int main() {
    cin >> n;
    string cur;
    go(cur, 0, 0);
    cout << out;
}
