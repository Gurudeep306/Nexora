#include <bits/stdc++.h>
using namespace std;

string s;
vector<string> parts, res;

bool ok(const string& p) {
    return !p.empty() && p.size() <= 3 && (p == "0" || p[0] != '0') && stoi(p) <= 255;
}

void go(size_t i) {
    if (parts.size() == 4) {
        if (i == s.size()) res.push_back(parts[0] + "." + parts[1] + "." + parts[2] + "." + parts[3]);
        return;
    }
    for (size_t len = 1; len <= 3 && i + len <= s.size(); len++) {
        string p = s.substr(i, len);
        if (!ok(p)) continue;                     // refuse a bad part at once
        parts.push_back(p);
        go(i + len);
        parts.pop_back();
    }
}

int main() {
    cin >> s;
    if (s.size() <= 12) go(0);
    sort(res.begin(), res.end());
    if (res.empty()) { cout << 0 << "\n"; return 0; }
    cout << res.size() << "\n";
    for (auto& r : res) cout << r << "\n";
}
