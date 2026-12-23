#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string text;
    int k;
    cin >> text >> k;
    vector<array<int, 26>> go(1);
    go[0].fill(-1);
    vector<int> term(k), len(k);
    for (int p = 0; p < k; p++) {
        string w;
        cin >> w;
        len[p] = w.size();
        int u = 0;
        for (char ch : w) {
            int c = ch - 'a';
            if (go[u][c] < 0) {
                go[u][c] = go.size();
                go.emplace_back();
                go.back().fill(-1);
            }
            u = go[u][c];
        }
        term[p] = u;   // node where pattern p ends
    }
    int m = go.size();
    vector<int> fail(m, 0), order;   // order: BFS order (by depth)
    order.reserve(m);
    queue<int> q;
    for (int c = 0; c < 26; c++) {
        if (go[0][c] < 0) go[0][c] = 0;
        else q.push(go[0][c]);
    }
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int c = 0; c < 26; c++) {
            int v = go[u][c];
            if (v < 0) go[u][c] = go[fail[u]][c];   // missing edge: borrow the fallback's move
            else { fail[v] = go[fail[u]][c]; q.push(v); }
        }
    }
    vector<long long> cnt(m, 0);
    for (int i = 0, u = 0; i < (int)text.size(); i++) {
        u = go[u][text[i] - 'a'];
        cnt[u]++;   // one visit per text position
    }
    for (int i = (int)order.size() - 1; i >= 0; i--) cnt[fail[order[i]]] += cnt[order[i]];   // deepest first
    string out;
    for (int p = 0; p < k; p++) out += cnt[term[p]] ? "YES\n" : "NO\n";
    cout << out;
}
