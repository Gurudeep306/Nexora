#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int n, k; cin >> n >> k;
    vector<int> steps(k);
    for (auto& s : steps) cin >> s;
    vector<long long> ways(n + 1, 0);
    ways[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int s : steps)
            if (s <= i) ways[i] = (ways[i] + ways[i - s]) % MOD;   // last move was s
    cout << ways[n] << "\n";
}
