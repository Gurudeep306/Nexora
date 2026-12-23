#include <bits/stdc++.h>
using namespace std;
const long long MOD = 1000000007LL;
string s;
vector<long long> memo;

long long ways(int i) {
    int n = s.size();
    if (i == n) return 1;                         // read everything: one decoding
    if (s[i] == '0') return 0;                    // no code starts with 0
    if (memo[i] != -1) return memo[i];
    long long w = ways(i + 1);                    // one digit
    if (i + 1 < n && (s[i] - '0') * 10 + (s[i + 1] - '0') <= 26) w += ways(i + 2);   // two digits
    return memo[i] = w % MOD;
}

int main() {
    cin >> s;
    memo.assign(s.size(), -1);
    cout << ways(0) << "\n";
}
