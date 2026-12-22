#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int m;
    cin >> m;
    vector<string> tok(m);
    for (auto& s : tok) cin >> s;

    vector<long long> val;
    vector<int> L, R;
    auto make = [&](const string& s) {
        val.push_back(stoll(s));
        L.push_back(-1);
        R.push_back(-1);
        return (int)val.size() - 1;
    };

    // rebuild: each parent in the queue takes the next two entries
    queue<int> q;
    q.push(make(tok[0]));
    int i = 1;
    while (!q.empty() && i < m) {
        int p = q.front(); q.pop();
        if (tok[i] != "null") { L[p] = make(tok[i]); q.push(L[p]); }
        i++;
        if (i < m && tok[i] != "null") { R[p] = make(tok[i]); q.push(R[p]); }
        i++;
    }

    // preorder with an explicit stack (the tree may be deep)
    string out;
    vector<int> st = {0};
    while (!st.empty()) {
        int x = st.back(); st.pop_back();
        out += to_string(val[x]) + ' ';
        if (R[x] >= 0) st.push_back(R[x]);
        if (L[x] >= 0) st.push_back(L[x]);
    }
    out.pop_back();
    cout << out << '\n';
    return 0;
}
