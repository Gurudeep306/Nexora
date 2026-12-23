#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int r, c; cin >> r >> c;
    vector<long long> row(c, 1);                    // the top row: one route each
    for (int i = 1; i < r; i++)
        for (int j = 1; j < c; j++)
            row[j] = (row[j] + row[j - 1]) % MOD;   // from above + from the left
    cout << row[c - 1] << "\n";
}
