#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    string s, t;
    cin >> s >> t;
    int m = t.size();
    vector<long long> ways(m + 1, 0);
    ways[0] = 1;
    for (char c : s)
        for (int j = m; j >= 1; j--)               // downward: this letter is used once
            if (t[j - 1] == c) ways[j] = (ways[j] + ways[j - 1]) % MOD;
    cout << ways[m] << "\n";
}
