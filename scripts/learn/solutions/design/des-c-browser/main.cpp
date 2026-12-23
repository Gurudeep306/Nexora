#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string home, op, url;
    int q;
    cin >> home >> q;
    vector<string> hist(q + 1);
    hist[0] = home;
    int cur = 0, last = 0;
    string out;
    while (q--) {
        cin >> op;
        if (op == "visit") {
            cin >> url;
            hist[++cur] = url;
            last = cur;                       // forward history is gone
        } else {
            int k; cin >> k;
            cur = op == "back" ? max(0, cur - k) : min(last, cur + k);
            out += hist[cur] + "\n";
        }
    }
    cout << (out.empty() ? "NONE\n" : out);
}
