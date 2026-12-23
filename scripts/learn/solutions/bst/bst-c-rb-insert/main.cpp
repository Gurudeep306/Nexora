#include <bits/stdc++.h>
using namespace std;

vector<long long> key;
vector<int> L, R, P;
vector<char> red;
int root = -1;

// rotate left at x: its right child y takes its place
void rotLeft(int x) {
    int y = R[x];
    R[x] = L[y];
    if (L[y] >= 0) P[L[y]] = x;
    P[y] = P[x];
    if (P[x] < 0) root = y;
    else if (x == L[P[x]]) L[P[x]] = y;
    else R[P[x]] = y;
    L[y] = x;
    P[x] = y;
}

// rotate right at x: its left child y takes its place
void rotRight(int x) {
    int y = L[x];
    L[x] = R[y];
    if (R[y] >= 0) P[R[y]] = x;
    P[y] = P[x];
    if (P[x] < 0) root = y;
    else if (x == R[P[x]]) R[P[x]] = y;
    else L[P[x]] = y;
    R[y] = x;
    P[x] = y;
}

void insert(int z) {
    int y = -1, x = root;
    while (x >= 0) { y = x; x = key[z] < key[x] ? L[x] : R[x]; }
    P[z] = y;
    if (y < 0) root = z;
    else if (key[z] < key[y]) L[y] = z;
    else R[y] = z;
    red[z] = 1;
    while (P[z] >= 0 && red[P[z]]) {
        int p = P[z], g = P[p];
        if (p == L[g]) {
            int u = R[g];
            if (u >= 0 && red[u]) {           // red uncle: recolour, move up
                red[p] = red[u] = 0;
                red[g] = 1;
                z = g;
            } else {
                if (z == R[p]) {              // zig-zag: make it a straight line
                    z = p;
                    rotLeft(z);
                    p = P[z];
                }
                red[p] = 0;                   // straight line: recolour and rotate
                red[g] = 1;
                rotRight(g);
            }
        } else {
            int u = L[g];
            if (u >= 0 && red[u]) {
                red[p] = red[u] = 0;
                red[g] = 1;
                z = g;
            } else {
                if (z == L[p]) {
                    z = p;
                    rotRight(z);
                    p = P[z];
                }
                red[p] = 0;
                red[g] = 1;
                rotLeft(g);
            }
        }
    }
    red[root] = 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    key.resize(n);
    L.assign(n, -1);
    R.assign(n, -1);
    P.assign(n, -1);
    red.assign(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> key[i];
        insert(i);
    }
    vector<int> st = {root};
    string out;
    while (!st.empty()) {
        int x = st.back();
        st.pop_back();
        if (!out.empty()) out += ' ';
        out += to_string(key[x]) + (red[x] ? 'R' : 'B');
        if (R[x] >= 0) st.push_back(R[x]);
        if (L[x] >= 0) st.push_back(L[x]);
    }
    cout << out << '\n';
    return 0;
}
