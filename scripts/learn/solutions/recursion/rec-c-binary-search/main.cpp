#include <bits/stdc++.h>
using namespace std;

vector<long long> a;

int find(int lo, int hi, long long x) {
    if (lo > hi) return -1;                     // empty range: not here
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    if (x < a[mid]) return find(lo, mid - 1, x);
    return find(mid + 1, hi, x);
}

int main() {
    int n, q;
    scanf("%d", &n);
    a.resize(n);
    for (auto &v : a) scanf("%lld", &v);
    scanf("%d", &q);
    string out;
    for (int i = 0; i < q; i++) {
        long long x;
        scanf("%lld", &x);
        out += to_string(find(0, n - 1, x));
        out += (i + 1 < q ? ' ' : '\n');
    }
    fputs(out.c_str(), stdout);
}
