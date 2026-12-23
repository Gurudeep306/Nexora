#include <bits/stdc++.h>
using namespace std;

const int MAXN = 30005;
int L[MAXN], R[MAXN], key_[MAXN], sz[MAXN], nodes = 0;     // node 0 = empty
unsigned pri[MAXN];
mt19937 rng(20261222);

int newNode(int k) { ++nodes; key_[nodes] = k; pri[nodes] = rng(); sz[nodes] = 1; return nodes; }
void pull(int t) { sz[t] = 1 + sz[L[t]] + sz[R[t]]; }

void split(int t, int k, int& a, int& b) {                  // a: keys < k, b: keys >= k
    if (!t) { a = b = 0; return; }
    if (key_[t] < k) { split(R[t], k, R[t], b); a = t; }
    else { split(L[t], k, a, L[t]); b = t; }
    pull(t);
}
int merge(int a, int b) {                                   // every key of a < every key of b
    if (!a || !b) return a | b;
    if (pri[a] > pri[b]) { R[a] = merge(R[a], b); pull(a); return a; }
    L[b] = merge(a, L[b]); pull(b); return b;
}
bool contains(int t, int k) {
    while (t) { if (key_[t] == k) return true; t = k < key_[t] ? L[t] : R[t]; }
    return false;
}
int kth(int t, int k) {                                     // k from 1
    while (true) {
        if (k <= sz[L[t]]) t = L[t];
        else if (k == sz[L[t]] + 1) return key_[t];
        else { k -= sz[L[t]] + 1; t = R[t]; }
    }
}
int countLess(int t, int x) {
    int c = 0;
    while (t) {
        if (key_[t] < x) { c += sz[L[t]] + 1; t = R[t]; }
        else t = L[t];
    }
    return c;
}

int main() {
    int q, root = 0;
    scanf("%d", &q);
    while (q--) {
        int t, x;
        scanf("%d %d", &t, &x);
        if (t == 1) {
            if (contains(root, x)) continue;
            int a, b;
            split(root, x, a, b);
            root = merge(merge(a, newNode(x)), b);
        } else if (t == 2) {
            int a, b, mid;
            split(root, x, a, b);
            split(b, x + 1, mid, b);                        // mid holds x, if it was there
            root = merge(a, b);
        } else if (t == 3) {
            printf("%d\n", x <= sz[root] ? kth(root, x) : -1);
        } else {
            printf("%d\n", countLess(root, x));
        }
    }
}
