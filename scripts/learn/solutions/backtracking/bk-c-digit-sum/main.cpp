#include <bits/stdc++.h>
using namespace std;

int n;
string path, out;
int cnt = 0;

void go(int len, int left) {
    if (len == n) { if (left == 0) { out += path; out += '\n'; cnt++; } return; }
    for (int d = (len == 0 ? 1 : 0); d <= 9; d++) {
        if (d > left) break;                              // overshoots
        if (left - d > 9 * (n - len - 1)) continue;       // the rest cannot catch up
        path[len] = char('0' + d);
        go(len + 1, left - d);
    }
}

int main() {
    int S; cin >> n >> S;
    path.assign(n, '0');
    go(0, S);
    if (cnt == 0) cout << 0 << "\n";
    else cout << cnt << "\n" << out;
}
