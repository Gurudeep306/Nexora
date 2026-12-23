#include <bits/stdc++.h>
using namespace std;

int n, cnt = 0;
string path, out;

void go(int open, int close) {
    if ((int)path.size() == 2 * n) { out += path; out += '\n'; cnt++; return; }
    if (open < n) { path += '('; go(open + 1, close); path.pop_back(); }
    if (close < open) { path += ')'; go(open, close + 1); path.pop_back(); }   // something to close
}

int main() {
    cin >> n;
    go(0, 0);
    cout << cnt << "\n" << out;
}
