#include <bits/stdc++.h>
using namespace std;

int n, cnt = 0;
vector<int> a, cur;
string out;

void go(int start) {
    if (!cur.empty()) {
        for (size_t i = 0; i < cur.size(); i++) { if (i) out += ' '; out += to_string(cur[i]); }
        out += '\n'; cnt++;
    }
    for (int i = start; i < n; i++) {
        if (i > start && a[i] == a[i - 1]) continue;      // same value at this level
        cur.push_back(a[i]);
        go(i + 1);
        cur.pop_back();
    }
}

int main() {
    cin >> n; a.resize(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    go(0);
    cout << cnt << "\n" << out;
}
