#include <bits/stdc++.h>
using namespace std;

string s, cur, out;
vector<bool> used;

void go() {
    if (cur.size() == s.size()) { out += cur; out += '\n'; return; }
    for (size_t i = 0; i < s.size(); i++) {
        if (used[i]) continue;
        used[i] = true; cur.push_back(s[i]);
        go();
        cur.pop_back(); used[i] = false;      // undo the choice
    }
}

int main() {
    cin >> s;
    used.assign(s.size(), false);
    go();
    cout << out;
}
