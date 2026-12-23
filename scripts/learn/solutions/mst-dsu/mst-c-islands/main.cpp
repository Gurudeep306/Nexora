#include <bits/stdc++.h>
using namespace std;

vector<int> parent_;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

int main() {
    int R, C, k;
    scanf("%d %d %d", &R, &C, &k);
    parent_.resize(R * C);
    iota(parent_.begin(), parent_.end(), 0);
    vector<char> land(R * C, 0);
    int count = 0;
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    string out;
    for (int i = 0; i < k; i++) {
        int r, c;
        scanf("%d %d", &r, &c);
        r--; c--;
        int x = r * C + c;
        if (!land[x]) {
            land[x] = 1;
            count++;  // a new island of one cell
            for (int d = 0; d < 4; d++) {
                int rr = r + dr[d], cc = c + dc[d];
                if (rr < 0 || rr >= R || cc < 0 || cc >= C || !land[rr * C + cc]) continue;
                int a = find(x), b = find(rr * C + cc);
                if (a != b) { parent_[a] = b; count--; }  // two islands become one
            }
        }
        if (i) out += ' ';
        out += to_string(count);
    }
    puts(out.c_str());
}
