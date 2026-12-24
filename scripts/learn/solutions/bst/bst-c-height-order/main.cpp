#include <bits/stdc++.h>
using namespace std;

// node i holds key[i]; L[i] and R[i] are its children (-1 = none); node 0 is the root
int n;
vector<long long> key;
vector<int> L, R;

// insert the keys in input order: walk down, hang the new node on the free side
void build() {
    L.assign(n, -1);
    R.assign(n, -1);
    for (int i = 1; i < n; i++) {
        int cur = 0;
        while (true) {
            int &next = key[i] < key[cur] ? L[cur] : R[cur];
            if (next < 0) { next = i; break; }
            cur = next;
        }
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    key.resize(n);
    for (auto &k : key) cin >> k;
    build();
    vector<int> depth(n, 1);
    // re-walk each key to find the depth its insertion reached
    for (int i = 1; i < n; i++) {
        int cur = 0, d = 1;
        while (cur != i) {
            cur = key[i] < key[cur] ? L[cur] : R[cur];
            d++;
        }
        depth[i] = d;
    }
    int h = *max_element(depth.begin(), depth.end());
    vector<int> cnt(h + 1, 0);
    for (int d : depth) cnt[d]++;
    cout << h << '\n';
    for (int d = 1; d <= h; d++) cout << cnt[d] << (d == h ? '\n' : ' ');
    return 0;
}
