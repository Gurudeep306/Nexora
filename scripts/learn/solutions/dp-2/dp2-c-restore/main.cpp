#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    string s; long long k;
    cin >> s >> k;
    int n = s.size(), D = to_string(k).size();
    vector<long long> ways(n + 1, 0);
    ways[n] = 1;                                         // nothing left: one way
    for (int i = n - 1; i >= 0; i--) {
        if (s[i] == '0') continue;                       // no leading zeros
        long long val = 0, total = 0;
        for (int j = i; j < n && j < i + D; j++) {       // first number s[i..j]
            val = val * 10 + (s[j] - '0');
            if (val > k) break;
            total += ways[j + 1];
        }
        ways[i] = total % MOD;
    }
    cout << ways[0] << "\n";
}
