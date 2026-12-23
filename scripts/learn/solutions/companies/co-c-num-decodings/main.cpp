#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;
    const long long MOD = 1000000007;
    long long prev2 = 1, prev1 = s[0] != '0';          // empty prefix, first digit
    for (size_t i = 1; i < s.size(); i++) {
        long long cur = 0;
        if (s[i] != '0') cur += prev1;                                   // last digit alone
        if (s[i - 1] == '1' || (s[i - 1] == '2' && s[i] <= '6')) cur += prev2;   // last two: 10..26
        prev2 = prev1; prev1 = cur % MOD;
    }
    cout << prev1 << "\n";
}
