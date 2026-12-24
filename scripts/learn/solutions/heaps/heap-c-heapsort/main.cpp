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
    auto print = [&]() {
        for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i];
        cout << "\n";
    };
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n, true);   // build a max-heap
    print();
    for (int end = n - 1; end > 0; end--) {
        swap(a[0], a[end]);                                         // the maximum goes to its place
        siftDown(a, 0, end, true);
    }
    print();
}
