#include <bits/stdc++.h>
using namespace std;

string key_of(const string& w) {
    string k = w;
    int d = w[0] - 'a';
    for (char& c : k) c = char('a' + (c - 'a' - d + 26) % 26);
    return k;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_map<string, vector<string>> g;
    for (int i = 0; i < n; i++) { string w; cin >> w; g[key_of(w)].push_back(w); }
    vector<vector<string>> groups;
    for (auto& [k, v] : g) { sort(v.begin(), v.end()); groups.push_back(v); }
    sort(groups.begin(), groups.end());
    string out = to_string(groups.size()) + "\n";
    for (auto& v : groups) {
        for (size_t i = 0; i < v.size(); i++) { if (i) out += ' '; out += v[i]; }
        out += '\n';
    }
    cout << out;
}
