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
    for (int dir = 0; dir < 2; dir++) {
        // dir 0: keep going left (smallest); dir 1: keep going right (largest)
        string line;
        for (int x = 0; x >= 0; x = dir == 0 ? L[x] : R[x]) {
            if (!line.empty()) line += ' ';
            line += to_string(key[x]);
        }
        cout << line << '\n';
    }
    return 0;
}
