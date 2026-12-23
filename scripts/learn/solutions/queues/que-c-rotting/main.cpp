#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c;
    scanf("%d %d", &r, &c);
    vector<string> g(r);
    char buf[200005];
    for (auto &row : g) { scanf("%200000s", buf); row = buf; }
    queue<array<int, 3>> q;                      // (row, col, minute)
    int fresh = 0;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            if (g[i][j] == '2') q.push({i, j, 0});
            else if (g[i][j] == '1') fresh++;
        }
    int last = 0;
    int di[] = {1, -1, 0, 0}, dj[] = {0, 0, 1, -1};
    while (!q.empty()) {
        auto [i, j, t] = q.front();
        q.pop();
        last = t;
        for (int k = 0; k < 4; k++) {
            int a = i + di[k], b = j + dj[k];
            if (a >= 0 && a < r && b >= 0 && b < c && g[a][b] == '1') {
                g[a][b] = '2';                   // mark when enqueuing
                fresh--;
                q.push({a, b, t + 1});
            }
        }
    }
    printf("%d\n", fresh ? -1 : last);
}
