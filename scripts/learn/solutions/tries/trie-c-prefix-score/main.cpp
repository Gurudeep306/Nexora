#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<string> w(n);
    vector<array<int, 26>> nxt(1);
    nxt[0].fill(0);
    vector<long long> pass(1, 0);
    for (auto& s : w) {
        cin >> s;
        int cur = 0;
        for (char ch : s) {
            int c = ch - 'a';
            if (!nxt[cur][c]) {
                nxt[cur][c] = nxt.size();
                nxt.emplace_back();
                nxt.back().fill(0);
                pass.push_back(0);
            }
            cur = nxt[cur][c];
            pass[cur]++;
        }
    }
    string out;
    for (auto& s : w) {                         // the path's counts are its prefixes' scores
        long long total = 0;
        int cur = 0;
        for (char ch : s) {
            cur = nxt[cur][ch - 'a'];
            total += pass[cur];
        }
        out += to_string(total) + "\n";
    }
    cout << out;
}
