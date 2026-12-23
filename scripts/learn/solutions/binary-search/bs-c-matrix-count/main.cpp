#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c, q;
    scanf("%d %d %d", &r, &c, &q);
    vector<vector<int>> M(r, vector<int>(c));
    for (auto& row : M) for (auto& x : row) scanf("%d", &x);
    string out;
    while (q--) {
        int x;
        scanf("%d", &x);
        int i = r - 1, j = 0;
        long long cnt = 0;
        while (i >= 0 && j < c) {
            if (M[i][j] <= x) { cnt += i + 1; j++; }
            else i--;
        }
        out += to_string(cnt);
        out += '\n';
    }
    fputs(out.c_str(), stdout);
}
