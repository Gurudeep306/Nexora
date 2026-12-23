#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int m, n;
    cin >> m >> n;
    vector<long long> t(m, -1);
    for (int i = 0; i < n; i++) {
        long long k;
        cin >> k;
        int p = k % m;
        while (t[p] != -1) p = (p + 1) % m;     // probe the next slot, wrapping around
        t[p] = k;
    }
    for (int i = 0; i < m; i++) cout << t[i] << (i + 1 < m ? ' ' : '\n');
}
