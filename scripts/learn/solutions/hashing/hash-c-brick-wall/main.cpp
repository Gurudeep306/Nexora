#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int r;
    cin >> r;
    unordered_map<long long, int> edges;
    int most = 0;
    for (int i = 0; i < r; i++) {
        int c;
        cin >> c;
        long long x = 0;
        for (int j = 0; j < c; j++) {
            long long w;
            cin >> w;
            x += w;
            if (j + 1 < c) most = max(most, ++edges[x]);   // skip the wall's right side
        }
    }
    cout << r - most << '\n';
}
