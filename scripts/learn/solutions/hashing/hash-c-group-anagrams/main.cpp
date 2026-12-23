#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_map<string, vector<string>> g;
    for (int i = 0; i < n; i++) {
        string w;
        cin >> w;
        string key = w;
        sort(key.begin(), key.end());
        g[key].push_back(w);
    }
    vector<vector<string>> groups;
    for (auto& [k, v] : g) { sort(v.begin(), v.end()); groups.push_back(v); }
    sort(groups.begin(), groups.end());           // vectors compare word by word
    string out = to_string(groups.size()) + "\n";
    for (auto& v : groups) {
        for (size_t i = 0; i < v.size(); i++) { if (i) out += ' '; out += v[i]; }
        out += '\n';
    }
    cout << out;
}
