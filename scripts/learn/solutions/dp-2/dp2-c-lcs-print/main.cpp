#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    int n = a.size(), m = b.size();
    vector<vector<short>> S(n + 2, vector<short>(m + 2, 0));     // LCS of a[i..], b[j..]
    for (int i = n - 1; i >= 0; i--)
        for (int j = m - 1; j >= 0; j--)
            S[i][j] = a[i] == b[j] ? S[i + 1][j + 1] + 1 : max(S[i + 1][j], S[i][j + 1]);
    auto nexts = [](const string& x) {
        vector<array<int, 26>> nx(x.size() + 1);
        nx[x.size()].fill(-1);
        for (int i = (int)x.size() - 1; i >= 0; i--) { nx[i] = nx[i + 1]; nx[i][x[i] - 'a'] = i; }
        return nx;
    };
    auto na = nexts(a), nb = nexts(b);
    int i = 0, j = 0, need = S[0][0];
    string out;
    while (need > 0)
        for (int c = 0; c < 26; c++) {
            int p = na[i][c], q = nb[j][c];
            if (p >= 0 && q >= 0 && S[p + 1][q + 1] == need - 1) {   // c can come next
                out += char('a' + c);
                i = p + 1; j = q + 1; need--;
                break;
            }
        }
    cout << out << "\n";
}
