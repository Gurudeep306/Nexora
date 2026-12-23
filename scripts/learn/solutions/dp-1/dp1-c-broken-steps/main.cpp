#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int n, m; cin >> n >> m;
    vector<char> broken(n + 1, 0);
    for (int i = 0; i < m; i++) { int b; cin >> b; broken[b] = 1; }
    vector<long long> ways(n + 1, 0);
    ways[0] = 1;
    for (int i = 1; i <= n; i++) {
        if (broken[i]) continue;                         // nobody stands here
        ways[i] = ways[i - 1];
        if (i >= 2) ways[i] = (ways[i] + ways[i - 2]) % MOD;
    }
    cout << ways[n] << "\n";
}
