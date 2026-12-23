#include <bits/stdc++.h>
using namespace std;

int n, cnt = 0;
string path, out;

void go(int len) {
    if (len == n) { out += path; out += '\n'; cnt++; return; }
    path[len] = '0'; go(len + 1);
    if (len == 0 || path[len - 1] == '0') {   // a 1 may not follow a 1
        path[len] = '1'; go(len + 1);
    }
}

int main() {
    cin >> n;
    path.assign(n, '0');
    go(0);
    cout << cnt << "\n" << out;
}
