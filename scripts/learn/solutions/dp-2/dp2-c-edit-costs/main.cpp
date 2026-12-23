#include <bits/stdc++.h>
using namespace std;

int main() {
    long long I, D, R;
    string a, b;
    cin >> I >> D >> R >> a >> b;
    int n = a.size(), m = b.size();
    vector<long long> prev(m + 1), cur(m + 1);
    for (int j = 0; j <= m; j++) prev[j] = j * I;
    for (int i = 1; i <= n; i++) {
        cur[0] = i * D;
        for (int j = 1; j <= m; j++)
            cur[j] = a[i - 1] == b[j - 1] ? prev[j - 1]
                   : min({prev[j] + D, cur[j - 1] + I, prev[j - 1] + R});
        swap(prev, cur);
    }
    cout << prev[m] << "\n";
}
