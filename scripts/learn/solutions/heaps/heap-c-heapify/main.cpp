#include <bits/stdc++.h>
using namespace std;

// Sift a[i] down inside a[0 .. n-1]; max = true for a max-heap. Returns the swaps made.
long long siftDown(vector<long long>& a, int i, int n, bool mx) {
    auto better = [&](long long x, long long y) { return mx ? x > y : x < y; };
    long long s = 0;
    while (true) {
        int c = 2 * i + 1;
        if (c >= n) return s;
        if (c + 1 < n && better(a[c + 1], a[c])) c++;   // the better child; ties go left
        if (!better(a[c], a[i])) return s;
        swap(a[i], a[c]);
        i = c;
        s++;
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long swaps = 0;
    for (int i = n / 2 - 1; i >= 0; i--) swaps += siftDown(a, i, n, false);   // last parent first
    cout << swaps << "\n";
    for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i];
    cout << "\n";
}
