#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, amt; cin >> n >> amt;
    const long long MOD = 1000000007;
    vector<long long> ways(amt + 1, 0);
    ways[0] = 1;                                     // pay nothing
    for (int i = 0; i < n; i++) {
        int v; cin >> v;                             // coins outside: each combination counted once
        for (int x = v; x <= amt; x++) ways[x] = (ways[x] + ways[x - v]) % MOD;   // upwards: reuse allowed
    }
    cout << ways[amt] << "\n";
}
