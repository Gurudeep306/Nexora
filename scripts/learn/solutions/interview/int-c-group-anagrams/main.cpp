#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_map<string, vector<string>> groups;   // sorted letters -> words
    for (int i = 0; i < n; i++) {
        string w;
        cin >> w;
        string key = w;
        sort(key.begin(), key.end());
        groups[key].push_back(w);
    }
    vector<vector<string>> gs;
    for (auto& [key, g] : groups) { sort(g.begin(), g.end()); gs.push_back(g); }
    sort(gs.begin(), gs.end());                     // by first word (then the rest)
    string out = to_string(gs.size()) + "\n";
    for (auto& g : gs) {
        for (size_t i = 0; i < g.size(); i++) out += (i ? " " : "") + g[i];
        out += "\n";
    }
    cout << out;
}
