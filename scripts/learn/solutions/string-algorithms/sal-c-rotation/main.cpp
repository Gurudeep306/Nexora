#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    string a, b;
    cin >> n >> a >> b;
    vector<int> pi(n, 0);
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && b[i] != b[j]) j = pi[j - 1];
        if (b[i] == b[j]) j++;
        pi[i] = j;
    }
    // Search b in a + a (indexes taken mod n), stopping at the first match.
    for (int i = 0, j = 0; i < 2 * n - 1; i++) {
        char ch = a[i % n];
        while (j > 0 && ch != b[j]) j = pi[j - 1];
        if (ch == b[j]) j++;
        if (j == n) {
            cout << i - n + 1 << '\n';
            return 0;
        }
    }
    cout << -1 << '\n';
}
