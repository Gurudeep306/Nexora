#include <bits/stdc++.h>
using namespace std;

string s;
int n;
set<string> dict;
vector<bool> can;
vector<string> res, parts;

void go(int i) {
    if (i == n) {
        string line;
        for (size_t k = 0; k < parts.size(); k++) { if (k) line += ' '; line += parts[k]; }
        res.push_back(line); return;
    }
    for (int j = i + 1; j <= n; j++) {
        if (!can[j] || !dict.count(s.substr(i, j - i))) continue;   // only steps that can finish
        parts.push_back(s.substr(i, j - i));
        go(j);
        parts.pop_back();
    }
}

int main() {
    int m; cin >> s >> m;
    for (int i = 0; i < m; i++) { string w; cin >> w; dict.insert(w); }
    n = s.size();
    can.assign(n + 1, false); can[n] = true;
    for (int i = n - 1; i >= 0; i--)
        for (int j = i + 1; j <= n && !can[i]; j++)
            if (can[j] && dict.count(s.substr(i, j - i))) can[i] = true;
    go(0);
    sort(res.begin(), res.end());
    if (res.empty()) { cout << 0 << "\n"; return 0; }
    cout << res.size() << "\n";
    for (auto& r : res) cout << r << "\n";
}
