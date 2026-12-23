#include <bits/stdc++.h>
using namespace std;

int main() {
    string p, t;
    cin >> p >> t;
    int m = t.size();
    vector<char> prev(m + 1, 0), cur(m + 1, 0);
    prev[0] = 1;                                         // empty matches empty
    for (char c : p) {
        cur[0] = prev[0] && c == '*';                    // stars may match nothing
        for (int j = 1; j <= m; j++) {
            if (c == '*') cur[j] = prev[j] || cur[j - 1];         // empty run, or eat t[j]
            else cur[j] = (c == '?' || c == t[j - 1]) && prev[j - 1];
        }
        swap(prev, cur);
    }
    cout << (prev[m] ? "YES" : "NO") << "\n";
}
