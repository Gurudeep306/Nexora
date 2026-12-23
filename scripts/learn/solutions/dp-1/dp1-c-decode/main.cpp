#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    string s; cin >> s;
    int n = s.size();
    long long prev2 = 1, prev1 = s[0] != '0';       // ways[0], ways[1]
    for (int i = 2; i <= n; i++) {
        long long cur = 0;
        if (s[i - 1] != '0') cur += prev1;          // last letter: one digit
        int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
        if (two >= 10 && two <= 26) cur += prev2;   // last letter: two digits
        prev2 = prev1; prev1 = cur % MOD;
    }
    cout << prev1 << "\n";
}
