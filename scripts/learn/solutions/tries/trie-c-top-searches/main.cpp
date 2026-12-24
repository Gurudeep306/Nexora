#include <bits/stdc++.h>
using namespace std;

vector<string> word;
vector<long long> cnt;

bool better(int a, int b) { return cnt[a] != cnt[b] ? cnt[a] > cnt[b] : word[a] < word[b]; }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    word.resize(n);
    cnt.resize(n);
    vector<array<int, 26>> nxt(1);
    nxt[0].fill(0);
    vector<vector<int>> top(1);
    for (int i = 0; i < n; i++) {
        cin >> word[i] >> cnt[i];
        int cur = 0;
        for (char ch : word[i]) {
            int c = ch - 'a';
            if (!nxt[cur][c]) {
                nxt[cur][c] = nxt.size();
                nxt.emplace_back();
                nxt.back().fill(0);
                top.emplace_back();
            }
            cur = nxt[cur][c];
            auto& t = top[cur];                 // insert i into this node's best three
            t.push_back(i);
            for (int k = t.size() - 1; k > 0 && better(t[k], t[k - 1]); k--) swap(t[k], t[k - 1]);
            if (t.size() > 3) t.pop_back();
        }
    }
    int q;
    cin >> q;
    string p, out;
    while (q--) {
        cin >> p;
        int cur = 0;
        for (char ch : p) if (!(cur = nxt[cur][ch - 'a'])) break;
        if (!cur) { out += "-\n"; continue; }
        for (size_t k = 0; k < top[cur].size(); k++) out += (k ? " " : "") + word[top[cur][k]];
        out += "\n";
    }
    cout << out;
}
