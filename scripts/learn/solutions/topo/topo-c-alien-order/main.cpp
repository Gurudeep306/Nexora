#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int k;
    cin >> k;
    vector<string> w(k);
    for (auto &s : w) cin >> s;
    bool present[26] = {}, adj[26][26] = {}, bad = false;
    for (auto &s : w) for (char c : s) present[c - 'a'] = true;
    for (int i = 0; i + 1 < k; i++) {
        const string &a = w[i], &b = w[i + 1];
        size_t j = 0, len = min(a.size(), b.size());
        while (j < len && a[j] == b[j]) j++;
        if (j < len) adj[a[j] - 'a'][b[j] - 'a'] = true; // the first difference
        else if (a.size() > b.size()) bad = true;       // "abc" before "ab"
    }
    int ind[26] = {};
    for (int x = 0; x < 26; x++) for (int y = 0; y < 26; y++) if (adj[x][y]) ind[y]++;
    priority_queue<int, vector<int>, greater<int>> pq;
    int total = 0;
    for (int x = 0; x < 26; x++) if (present[x]) {
        total++;
        if (ind[x] == 0) pq.push(x);
    }
    string out;
    while (!pq.empty()) {
        int x = pq.top();
        pq.pop();
        out += char('a' + x);
        for (int y = 0; y < 26; y++) if (adj[x][y] && --ind[y] == 0) pq.push(y);
    }
    cout << (bad || (int)out.size() < total ? "IMPOSSIBLE" : out) << '\n';
}
