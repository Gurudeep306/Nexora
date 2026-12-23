#include <bits/stdc++.h>
using namespace std;

int n;
string out;

void go(string &cur) {
    if ((int)cur.size() == n) { out += cur; out += '\n'; return; }
    cur.push_back('0'); go(cur); cur.pop_back();
    if (cur.empty() || cur.back() == '0') {          // a 1 may follow only a 0
        cur.push_back('1'); go(cur); cur.pop_back();
    }
}

int main() {
    cin >> n;
    string cur;
    go(cur);
    cout << out;
}
