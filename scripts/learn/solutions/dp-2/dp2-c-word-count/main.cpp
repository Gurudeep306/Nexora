#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    string s; int k;
    cin >> s >> k;
    unordered_set<string> dict;
    set<int> lens;
    for (int i = 0; i < k; i++) { string w; cin >> w; dict.insert(w); lens.insert(w.size()); }
    int n = s.size();
    vector<long long> ways(n + 1, 0);
    ways[0] = 1;
    for (int j = 1; j <= n; j++)
        for (int L : lens) {
            if (L > j) break;
            if (dict.count(s.substr(j - L, L))) ways[j] = (ways[j] + ways[j - L]) % MOD;   // last word
        }
    cout << ways[n] << "\n";
}
