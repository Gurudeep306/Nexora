#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b; cin >> a >> b;
    int m = b.size();
    vector<int> prev(m + 1, 0), cur(m + 1, 0);
    for (char ch : a) {
        for (int j = 1; j <= m; j++)
            cur[j] = (ch == b[j - 1]) ? prev[j - 1] + 1          // the two last letters match
                                      : max(prev[j], cur[j - 1]); // drop one of them
        swap(prev, cur);
    }
    cout << prev[m] << "\n";
}
