#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<array<int, 26>> nxt(1);
    nxt[0].fill(0);
    vector<int> kids(1, 0);
    vector<char> isEnd(1, 0);
    string w;
    for (int i = 0; i < n; i++) {
        cin >> w;
        int cur = 0;
        for (char ch : w) {
            int c = ch - 'a';
            if (!nxt[cur][c]) {
                nxt[cur][c] = nxt.size();
                nxt.emplace_back();
                nxt.back().fill(0);
                kids.push_back(0);
                isEnd.push_back(0);
                kids[cur]++;
            }
            cur = nxt[cur][c];
        }
        isEnd[cur] = 1;
    }
    string ans;
    int cur = 0;
    while (kids[cur] == 1 && !isEnd[cur]) {     // nothing branches and no word stops here
        int c = 0;
        while (!nxt[cur][c]) c++;
        ans += char('a' + c);
        cur = nxt[cur][c];
    }
    cout << (ans.empty() ? "-" : ans) << "\n";
}
