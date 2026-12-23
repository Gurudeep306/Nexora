#include <bits/stdc++.h>
using namespace std;

vector<int> parent_;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

int main() {
    int n;
    scanf("%d", &n);
    int N = n * n;
    vector<int> h(N), order(N);
    for (auto &x : h) scanf("%d", &x);
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int a, int b) { return h[a] < h[b]; });
    parent_.resize(N);
    iota(parent_.begin(), parent_.end(), 0);
    vector<char> on(N, 0);
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    int ans = h[0];
    for (int x : order) {  // the water reaches cells by height
        on[x] = 1;
        int r = x / n, c = x % n;
        for (int d = 0; d < 4; d++) {
            int rr = r + dr[d], cc = c + dc[d];
            if (rr < 0 || rr >= n || cc < 0 || cc >= n || !on[rr * n + cc]) continue;
            int a = find(x), b = find(rr * n + cc);
            if (a != b) parent_[a] = b;
        }
        if (on[0] && on[N - 1] && find(0) == find(N - 1)) { ans = h[x]; break; }
    }
    printf("%d\n", ans);
}
