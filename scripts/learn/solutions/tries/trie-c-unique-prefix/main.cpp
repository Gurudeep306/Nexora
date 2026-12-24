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
    vector<int> pass(1, 0);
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
    for (auto& s : w) {
        int cur = 0;
        size_t i = 0;
        while (i < s.size()) {
            cur = nxt[cur][s[i++] - 'a'];
            if (pass[cur] == 1) break;          // only this word goes through here
        }
        out.append(s, 0, i);
        out += "\n";
    }
    cout << out;
}
