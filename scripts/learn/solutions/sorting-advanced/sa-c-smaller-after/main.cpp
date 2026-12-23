#include <bits/stdc++.h>
using namespace std;

vector<long long> a;
vector<int> idx, tmp;
vector<long long> cnt;

void solve(int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    solve(lo, mid);
    solve(mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
        if (a[idx[i]] <= a[idx[j]]) { cnt[idx[i]] += j - (mid + 1); tmp[k++] = idx[i++]; }
        else tmp[k++] = idx[j++];
    }
    while (i <= mid) { cnt[idx[i]] += j - (mid + 1); tmp[k++] = idx[i++]; }
    while (j <= hi) tmp[k++] = idx[j++];
    for (k = lo; k <= hi; k++) idx[k] = tmp[k];
}

int main() {
    int n;
    scanf("%d", &n);
    a.resize(n);
    for (auto& x : a) scanf("%lld", &x);
    idx.resize(n);
    tmp.resize(n);
    cnt.assign(n, 0);
    iota(idx.begin(), idx.end(), 0);
    solve(0, n - 1);
    string s;
    for (int i = 0; i < n; i++) { if (i) s += ' '; s += to_string(cnt[i]); }
    puts(s.c_str());
}
