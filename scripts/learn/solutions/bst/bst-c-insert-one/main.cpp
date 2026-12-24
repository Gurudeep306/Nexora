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
    int q;
    cin >> q;
    string out;
    while (q--) {
        long long x;
        cin >> x;
        int cur = 0, id = key.size();
        key.push_back(x);
        L.push_back(-1);
        R.push_back(-1);
        while (true) {
            bool left = x < key[cur];
            int next = left ? L[cur] : R[cur];
            if (next < 0) {
                (left ? L[cur] : R[cur]) = id;
                out += to_string(key[cur]) + (left ? " L\n" : " R\n");
                break;
            }
            cur = next;
        }
    }
    cout << out;
    return 0;
}
