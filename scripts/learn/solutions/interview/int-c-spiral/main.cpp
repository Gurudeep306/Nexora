#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int R, C;
    cin >> R >> C;
    vector<vector<long long>> m(R, vector<long long>(C));
    for (auto& row : m) for (auto& x : row) cin >> x;
    vector<long long> out;
    int top = 0, bot = R - 1, lf = 0, rt = C - 1;
    while (top <= bot && lf <= rt) {
        for (int c = lf; c <= rt; c++) out.push_back(m[top][c]);
        for (int r = top + 1; r <= bot; r++) out.push_back(m[r][rt]);
        if (top < bot) for (int c = rt - 1; c >= lf; c--) out.push_back(m[bot][c]);     // not a single row
        if (lf < rt) for (int r = bot - 1; r > top; r--) out.push_back(m[r][lf]);       // not a single column
        top++; bot--; lf++; rt--;
    }
    string s;
    for (size_t i = 0; i < out.size(); i++) s += to_string(out[i]) + (i + 1 < out.size() ? " " : "\n");
    cout << s;
}
