#include <bits/stdc++.h>
using namespace std;

int n;
vector<int> a, cur;
string out;
int cnt = 0;

void go(int start) {
    if (!cur.empty()) {                                   // every node is a subset
        for (size_t i = 0; i < cur.size(); i++) { if (i) out += ' '; out += to_string(cur[i]); }
        out += '\n'; cnt++;
    }
    for (int i = start; i < n; i++) {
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
