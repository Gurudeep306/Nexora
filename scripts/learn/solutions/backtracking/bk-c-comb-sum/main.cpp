#include <bits/stdc++.h>
using namespace std;

vector<int> c, cur;
string out;
int cnt = 0;

void go(int start, int left) {
    if (left == 0) {
        for (size_t i = 0; i < cur.size(); i++) { if (i) out += ' '; out += to_string(cur[i]); }
        out += '\n'; cnt++; return;
    }
    for (int i = start; i < (int)c.size(); i++) {
        if (c[i] > left) break;                   // sorted: all later ones too big
        cur.push_back(c[i]);
        go(i, left - c[i]);                       // i again: reuse allowed
        cur.pop_back();
    }
}

int main() {
    int n, T; cin >> n >> T; c.resize(n);
    for (auto& x : c) cin >> x;
    sort(c.begin(), c.end());
    go(0, T);
    if (cnt == 0) cout << 0 << "\n";
    else cout << cnt << "\n" << out;
}
