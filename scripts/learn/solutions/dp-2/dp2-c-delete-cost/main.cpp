#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    int n = a.size(), m = b.size();
    long long total = 0;
    for (char c : a) total += c - 'a' + 1;
    for (char c : b) total += c - 'a' + 1;
    vector<long long> prev(m + 1, 0), cur(m + 1, 0);
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++)
            cur[j] = a[i - 1] == b[j - 1] ? prev[j - 1] + (a[i - 1] - 'a' + 1)   // keep it
                                           : max(prev[j], cur[j - 1]);
        swap(prev, cur);
    }
    cout << total - 2 * prev[m] << "\n";
}
