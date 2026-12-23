#include <bits/stdc++.h>
using namespace std;

vector<int> a, cur;
string out;
int cnt = 0;

void go(int start, int left) {
    if (left == 0) {
        for (size_t i = 0; i < cur.size(); i++) { if (i) out += ' '; out += to_string(cur[i]); }
        out += '\n'; cnt++; return;
    }
    for (int i = start; i < (int)a.size(); i++) {
        if (a[i] > left) break;                       // sorted: the rest are bigger
        if (i > start && a[i] == a[i - 1]) continue;  // same value at this level
        cur.push_back(a[i]);
        go(i + 1, left - a[i]);                       // each position once
        cur.pop_back();
    }
}

int main() {
    int n, T; cin >> n >> T; a.resize(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    go(0, T);
    if (cnt == 0) cout << 0 << "\n";
    else cout << cnt << "\n" << out;
}
