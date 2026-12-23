#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; int k;
    cin >> s >> k;
    unordered_set<string> dict;
    set<int> lens;
    for (int i = 0; i < k; i++) { string w; cin >> w; dict.insert(w); lens.insert(w.size()); }
    int n = s.size(), INF = n + 1;
    vector<int> best(n + 1, INF);
    best[0] = 0;
    for (int j = 1; j <= n; j++)
        for (int L : lens) {
            if (L > j) break;
            if (best[j - L] < INF && dict.count(s.substr(j - L, L)))   // last word
                best[j] = min(best[j], best[j - L] + 1);
        }
    cout << (best[n] < INF ? best[n] : -1) << "\n";
}
