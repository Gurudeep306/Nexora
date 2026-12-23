#include <bits/stdc++.h>
using namespace std;

int n, k, cnt = 0;
vector<int> cur;
string out;

void go(int start) {
    int len = cur.size();
    if (len == k) {
        for (int i = 0; i < k; i++) { if (i) out += ' '; out += to_string(cur[i]); }
        out += '\n'; cnt++; return;
    }
    for (int x = start; x <= n - (k - len) + 1; x++) {   // leave room for the rest
        cur.push_back(x);
        go(x + 1);
        cur.pop_back();
    }
}

int main() {
    cin >> n >> k;
    go(1);
    cout << cnt << "\n" << out;
}
