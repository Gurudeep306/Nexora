#include <bits/stdc++.h>
using namespace std;
const long long MOD = 1000000007LL;
long long memo[1005];

long long ways(int i) {
    if (i < 0) return 0;
    if (i == 0) return 1;
    if (memo[i] != -1) return memo[i];
    return memo[i] = (ways(i - 1) + ways(i - 2) + ways(i - 3)) % MOD;
}

int main() {
    int n;
    cin >> n;
    memset(memo, -1, sizeof memo);
    cout << ways(n) << "\n";
}
