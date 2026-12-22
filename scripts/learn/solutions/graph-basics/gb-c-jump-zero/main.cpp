#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    for (auto &x : a) cin >> x;
    int s;
    cin >> s;
    vector<char> seen(n, 0);
    queue<int> q;
    seen[s] = 1;
    q.push(s);
    while (!q.empty()) {
        int i = q.front();
        q.pop();
        if (a[i] == 0) { cout << "YES\n"; return 0; }
        for (int j : {i - a[i], i + a[i]})  // the only two moves from i
            if (j >= 0 && j < n && !seen[j]) { seen[j] = 1; q.push(j); }
    }
    cout << "NO\n";
    return 0;
}
