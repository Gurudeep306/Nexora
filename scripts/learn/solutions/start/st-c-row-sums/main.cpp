#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    for (int i = 0; i < n; i++) {
        long long s = 0;             // fresh total for every row
        for (int j = 0; j < m; j++) {
            long long x;
            cin >> x;
            s += x;
        }
        cout << s << "\n";
    }
    return 0;
}
