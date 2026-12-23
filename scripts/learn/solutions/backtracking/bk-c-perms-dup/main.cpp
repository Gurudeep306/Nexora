#include <bits/stdc++.h>
using namespace std;

int n, cnt = 0;
vector<int> a, cur;
vector<bool> used;
string out;

void go() {
    if ((int)cur.size() == n) {
        for (int i = 0; i < n; i++) { if (i) out += ' '; out += to_string(cur[i]); }
        out += '\n'; cnt++; return;
    }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        if (i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;   // copies in order
        used[i] = true; cur.push_back(a[i]);
        go();
        cur.pop_back(); used[i] = false;
    }
}

int main() {
    cin >> n; a.resize(n); used.assign(n, false);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    go();
    cout << cnt << "\n" << out;
}
