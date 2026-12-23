#include <bits/stdc++.h>
using namespace std;

const int MAXN = 20005;
int L[MAXN], R[MAXN], sz[MAXN], nodes = 0;             // node 0 = empty
long long val[MAXN], sum_[MAXN];
bool rev[MAXN];
unsigned pri[MAXN];
mt19937 rng(20261222);

int newNode(long long x) { ++nodes; val[nodes] = sum_[nodes] = x; sz[nodes] = 1; pri[nodes] = rng(); return nodes; }
void pull(int t) { sz[t] = 1 + sz[L[t]] + sz[R[t]]; sum_[t] = val[t] + sum_[L[t]] + sum_[R[t]]; }
void push(int t) {                                       // hand the reverse flag to the children
    if (t && rev[t]) { swap(L[t], R[t]); rev[L[t]] ^= 1; rev[R[t]] ^= 1; rev[t] = 0; }
}
void split(int t, int k, int& a, int& b) {               // a: the first k elements, b: the rest
    if (!t) { a = b = 0; return; }
    push(t);
    if (sz[L[t]] < k) { split(R[t], k - sz[L[t]] - 1, R[t], b); a = t; }
    else { split(L[t], k, a, L[t]); b = t; }
    pull(t);
}
int merge(int a, int b) {                                // a's elements come first
    if (!a || !b) return a | b;
    if (pri[a] > pri[b]) { push(a); R[a] = merge(R[a], b); pull(a); return a; }
    push(b); L[b] = merge(a, L[b]); pull(b); return b;
}
void collect(int t, vector<long long>& out) {            // in-order, without recursion
    vector<int> st;
    while (t || !st.empty()) {
        while (t) { push(t); st.push_back(t); t = L[t]; }
        t = st.back(); st.pop_back();
        out.push_back(val[t]);
        t = R[t];
    }
}

int main() {
    int n, m, root = 0;
    scanf("%d %d", &n, &m);
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); root = merge(root, newNode(x)); }
    while (m--) {
        int l, r, a, b, c;
        scanf("%d %d", &l, &r);
        split(root, l - 1, a, b);
        split(b, r - l + 1, b, c);                       // b = the piece l..r
        root = merge(merge(b, a), c);                    // paste it at the front
    }
    vector<long long> out;
    collect(root, out);
    for (size_t i = 0; i < out.size(); i++) printf("%lld%c", out[i], i + 1 == out.size() ? '\n' : ' ');
}
