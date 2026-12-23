#include <bits/stdc++.h>
using namespace std;
vector<string> tok;
size_t p = 0;
vector<long long> val = {0};
vector<int> L = {0}, R = {0};

int readNode() {
    const string &t = tok[p++];
    if (t == "#") return 0;
    int x = val.size();
    val.push_back(stoll(t));
    L.push_back(0);
    R.push_back(0);
    int l = readNode();
    L[x] = l;
    int r = readNode();
    R[x] = r;
    return x;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int m;
    cin >> m;
    tok.resize(m);
    for (auto &t : tok) cin >> t;
    readNode();
    vector<int> cur = {1};
    while (!cur.empty()) {
        vector<int> nxt;
        for (size_t i = 0; i < cur.size(); i++) {
            int x = cur[i];
            cout << val[x] << (i + 1 < cur.size() ? ' ' : '\n');
            if (L[x]) nxt.push_back(L[x]);
            if (R[x]) nxt.push_back(R[x]);
        }
        cur.swap(nxt);
    }
    return 0;
}
