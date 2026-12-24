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
    vector<long long> v(n);
    for (auto& x : v) cin >> x;
    vector<long long> a;
    long long up = 0;
    for (long long x : v) {                          // method 1: push one by one
        a.push_back(x);
        int i = a.size() - 1;
        while (i > 0 && a[(i - 1) / 2] > a[i]) {
            swap(a[i], a[(i - 1) / 2]);
            i = (i - 1) / 2;
            up++;
        }
    }
    long long down = 0;
    for (int i = n / 2 - 1; i >= 0; i--) down += siftDown(v, i, n, false);   // method 2: build-heap
    cout << up << " " << down << "\n";
}
