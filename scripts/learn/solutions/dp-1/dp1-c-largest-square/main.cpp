#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c; cin >> r >> c;
    vector<int> row(c + 1, 0);                      // row[0] is a sentinel 0
    int best = 0;
    for (int i = 0; i < r; i++) {
        string s; cin >> s;
        int diag = 0;                               // old row[j - 1]: the cell up-left
        for (int j = 1; j <= c; j++) {
            int up = row[j];
            row[j] = s[j - 1] == '1' ? 1 + min({row[j], row[j - 1], diag}) : 0;
            diag = up;
            best = max(best, row[j]);
        }
    }
    cout << best << "\n";
}
