#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b; cin >> a >> b;
    int m = b.size();
    vector<int> prev(m + 1), cur(m + 1);
    iota(prev.begin(), prev.end(), 0);               // "" -> first j letters: j inserts
    for (size_t i = 1; i <= a.size(); i++) {
        cur[0] = i;                                  // first i letters -> "": i deletes
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) cur[j] = prev[j - 1];                   // last letters match: free
            else cur[j] = 1 + min({prev[j - 1], prev[j], cur[j - 1]});        // replace, delete, insert
        }
        swap(prev, cur);
    }
    cout << prev[m] << "\n";
}
