#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<string> prods(n);
    for (auto &s : prods) cin >> s;
    string w; cin >> w;
    sort(prods.begin(), prods.end());
    string out, pre;
    for (char ch : w) {
        pre += ch;
        int j = lower_bound(prods.begin(), prods.end(), pre) - prods.begin();   // first word >= prefix
        string line;
        for (int k = j; k < min(n, j + 3) && prods[k].compare(0, pre.size(), pre) == 0; k++) {
            if (!line.empty()) line += ' ';
            line += prods[k];
        }
        out += (line.empty() ? "-" : line) + "\n";
    }
    cout << out;
}
