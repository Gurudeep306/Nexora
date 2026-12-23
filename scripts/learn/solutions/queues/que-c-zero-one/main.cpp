#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c;
    scanf("%d %d", &r, &c);
    vector<string> g(r);
    static char buf[200005];
    for (auto &row : g) { scanf("%200000s", buf); row = buf; }
    vector<int> dist(r * c, INT_MAX);
    deque<int> d;
    dist[0] = g[0][0] == '#';
    d.push_back(0);
    int di[] = {1, -1, 0, 0}, dj[] = {0, 0, 1, -1};
    while (!d.empty()) {
        int cell = d.front();
        d.pop_front();
        int i = cell / c, j = cell % c;
        for (int k = 0; k < 4; k++) {
            int a = i + di[k], b = j + dj[k];
            if (a < 0 || a >= r || b < 0 || b >= c) continue;
            int w = g[a][b] == '#', nxt = a * c + b;
            if (dist[cell] + w < dist[nxt]) {
                dist[nxt] = dist[cell] + w;
                if (w) d.push_back(nxt);        // one more wall: back
                else d.push_front(nxt);         // free step: same distance, front
            }
        }
    }
    printf("%d\n", dist[r * c - 1]);
}
