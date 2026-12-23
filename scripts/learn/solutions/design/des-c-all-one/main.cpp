#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    vector<int> prv(q + 2), nxt(q + 2), fc(q + 2, 0);     // node c = count c, node 0 = sentinel
    prv[0] = nxt[0] = 0;
    auto unlink_ = [&](int c) { nxt[prv[c]] = nxt[c]; prv[nxt[c]] = prv[c]; };
    auto insertAfter = [&](int a, int c) { prv[c] = a; nxt[c] = nxt[a]; prv[nxt[a]] = c; nxt[a] = c; };
    unordered_map<string, int> cnt;
    string op, k, out;
    while (q--) {
        cin >> op;
        if (op == "inc") {
            cin >> k;
            int c = cnt[k];
            if (fc[c + 1] == 0) insertAfter(c, c + 1);       // c + 1 sits right after c
            fc[c + 1]++;
            if (c > 0 && --fc[c] == 0) unlink_(c);
            cnt[k] = c + 1;
        } else if (op == "dec") {
            cin >> k;
            auto it = cnt.find(k);
            if (it == cnt.end()) continue;
            int c = it->second;
            if (c > 1) {
                if (fc[c - 1] == 0) insertAfter(prv[c], c - 1);   // right before c
                fc[c - 1]++;
                it->second = c - 1;
            } else cnt.erase(it);
            if (--fc[c] == 0) unlink_(c);
        } else {
            int c = op == "max" ? prv[0] : nxt[0];
            out += to_string(c) + "\n";                    // the sentinel is 0: empty gives 0
        }
    }
    cout << (out.empty() ? "NONE\n" : out);
}
