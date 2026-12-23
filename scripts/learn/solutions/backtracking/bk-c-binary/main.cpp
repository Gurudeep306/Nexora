#include <bits/stdc++.h>
using namespace std;

int n;
string path, out;

void go(int len) {
    if (len == n) { out += path; out += '\n'; return; }
    for (char bit : {'0', '1'}) {
        path[len] = bit;                       // choose (overwritten next turn: un-choose)
        go(len + 1);                           // explore
    }
}

int main() {
    cin >> n;
    path.assign(n, '0');
    go(0);
    cout << out;
}
