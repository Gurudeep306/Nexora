#include <bits/stdc++.h>
using namespace std;

int k, cnt = 0;
vector<int> cur;
string out;

void go(int start, int left) {
    if ((int)cur.size() == k) {
        if (left == 0) {
            for (int i = 0; i < k; i++) { if (i) out += ' '; out += char('0' + cur[i]); }
            out += '\n'; cnt++;
        }
        return;
    }
    for (int d = start; d <= 9; d++) {
        if (d > left) break;                      // digits only grow
        cur.push_back(d);
        go(d + 1, left - d);
        cur.pop_back();
    }
}

int main() {
    int T; cin >> k >> T;
    go(1, T);
    if (cnt == 0) cout << 0 << "\n";
    else cout << cnt << "\n" << out;
}
