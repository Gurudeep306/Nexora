#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<vector<int>, string>> v(n);
    for (auto& [parts, s] : v) {
        cin >> s;
        stringstream ss(s);
        string tok;
        while (getline(ss, tok, '.')) parts.push_back(stoi(tok));
    }
    sort(v.begin(), v.end());                          // vectors compare part by part, shorter first on a tie
    string out;
    for (auto& [parts, s] : v) { out += s; out += '\n'; }
    cout << out;
}
