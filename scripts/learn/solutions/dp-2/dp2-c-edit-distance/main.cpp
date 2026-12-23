#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    int n = a.size(), m = b.size();
    vector<int> prev(m + 1), cur(m + 1);
    for (int j = 0; j <= m; j++) prev[j] = j;                 // insert j letters
    for (int i = 1; i <= n; i++) {
        cur[0] = i;                                           // delete i letters
        for (int j = 1; j <= m; j++)
            cur[j] = a[i - 1] == b[j - 1] ? prev[j - 1]       // keep
                   : 1 + min({prev[j], cur[j - 1], prev[j - 1]}); // delete, insert, replace
        swap(prev, cur);
    }
    cout << prev[m] << "\n";
}
