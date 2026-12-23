#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    string s;
    cin >> s;
    int n = s.size();
    vector<long long> below(n, 0), cur(n, 0);               // row i + 1 and row i
    for (int i = n - 1; i >= 0; i--) {
        fill(cur.begin(), cur.end(), 0);
        cur[i] = 1;
        for (int j = i + 1; j < n; j++) {
            long long inner = j - 1 >= i + 1 ? below[j - 1] : 0;
            long long v = below[j] + cur[j - 1] - inner;           // avoid i, or avoid j
            if (s[i] == s[j]) v += inner + 1;                      // use both ends
            cur[j] = ((v % MOD) + MOD) % MOD;
        }
        swap(below, cur);
    }
    cout << below[n - 1] << "\n";
}
