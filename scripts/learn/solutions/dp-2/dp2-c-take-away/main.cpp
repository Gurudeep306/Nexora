#include <bits/stdc++.h>
using namespace std;

int main() {
    int m;
    scanf("%d", &m);
    vector<int> mv(m);
    for (auto& x : mv) scanf("%d", &x);
    int q;
    scanf("%d", &q);
    vector<int> qs(q);
    for (auto& x : qs) scanf("%d", &x);
    int N = *max_element(qs.begin(), qs.end());
    vector<char> win(N + 1, 0);                        // win[0] = false: no move
    for (int x = 1; x <= N; x++)
        for (int s : mv)
            if (s <= x && !win[x - s]) { win[x] = 1; break; }   // leave the opponent a loss
    string out;
    for (int x : qs) out += win[x] ? "First\n" : "Second\n";
    fputs(out.c_str(), stdout);
}
