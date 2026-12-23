#include <bits/stdc++.h>
using namespace std;

int n, k;
vector<int> cur;
string out;

void go(int start) {
    if ((int)cur.size() == k) {
        for (int i = 0; i < k; i++) { out += to_string(cur[i]); out += (i + 1 < k ? ' ' : '\n'); }
        return;
    }
    for (int x = start; x <= n && n - x + 1 >= k - (int)cur.size(); x++) {
        cur.push_back(x);
        go(x + 1);
        cur.pop_back();
    }
}

int main() {
    cin >> n >> k;
    go(1);
    cout << out;
}
